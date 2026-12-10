import assert from 'node:assert/strict';
import {test} from 'node:test';
import express from 'express';
import bcrypt from 'bcryptjs';
import authRoutes from '../routes/auth.js';
import User from '../models/User.js';
import Staff from '../models/Staff.js';
let clientNumber=0;
async function serve(t){
 const clientIp='127.0.0.'+(++clientNumber);
 const app=express();app.set("trust proxy",1);app.use(express.json());app.use(authRoutes);
 app.use((err,_req,res,_next)=>res.status(500).json({message:err.message}));
 const server=app.listen(0,'127.0.0.1');await new Promise(resolve=>server.once('listening',resolve));
 t.after(async()=>{server.closeAllConnections();await new Promise(resolve=>server.close(resolve));});
 const base='http://127.0.0.1:'+server.address().port;
 return (path,body)=>fetch(base+path,{method:'POST',headers:{'Content-Type':'application/json','X-Forwarded-For':clientIp},body:JSON.stringify(body)});
}
test('email correction requires signup password before changing account or sending mail',async t=>{
 const account={email:'old@example.test',verified:false,status:'active',password:await bcrypt.hash('Original123',4),save:async()=>{throw Error('must not save');}};
 t.mock.method(User,'findOne',async()=>account);
 const post=await serve(t);
 for(const password of [undefined,'Wrong123']){const res=await post('/resend-otp',{oldEmail:account.email,newEmail:'attacker@example.test',password});assert.equal(res.status,403);assert.equal(account.email,'old@example.test');}
});
test('valid signup password permits email correction and delivers only through mocked provider',async t=>{
 let saved=0;const account={email:'old@example.test',verified:false,status:'active',password:await bcrypt.hash('Original123',4),save:async()=>{saved++;}};
 t.mock.method(User,'findOne',async filter=>filter.email==='old@example.test'?account:null);
 const previous=[process.env.BREVO_API_KEY,process.env.BREVO_SENDER_EMAIL];
 process.env.BREVO_API_KEY='fixture';process.env.BREVO_SENDER_EMAIL='sender@example.test';
 t.after(()=>{for(const [i,key] of ['BREVO_API_KEY','BREVO_SENDER_EMAIL'].entries())if(previous[i]===undefined)delete process.env[key];else process.env[key]=previous[i];});
 const nativeFetch=globalThis.fetch;
 t.mock.method(globalThis,'fetch',(url,options)=>String(url).startsWith('https://api.brevo.com/')?Promise.resolve({ok:true,json:async()=>({messageId:'fixture'})}):nativeFetch(url,options));
 const post=await serve(t);const res=await post('/resend-otp',{oldEmail:account.email,newEmail:'corrected@example.test',password:'Original123'});
 assert.equal(res.status,200);assert.equal(account.email,'corrected@example.test');assert.equal(saved,1);assert.match(account.otpCode,/^\d{4}$/);
});
test('malformed authentication inputs are rejected before database access',async t=>{
 t.mock.method(User,'findOne',()=>{throw Error('must not query');});t.mock.method(Staff,'findOne',()=>{throw Error('must not query');});
 const post=await serve(t);
 for(const [path,body] of [['/signup',{name:'Test',email:{$ne:null},password:'Valid1234'}],['/login',{email:{$ne:null},password:'Valid1234'}],['/forgot-password',{email:{$ne:null}}],['/verify-otp',{email:'user@example.test'}],['/resend-otp',{oldEmail:{$ne:null}}]])assert.equal((await post(path,body)).status,400,path);
});
test('expired or absent OTP expiry and suspended accounts cannot receive verification tokens',async t=>{
 let account={email:'user@example.test',verified:false,otpCode:'1234',status:'active',save:async()=>{throw Error('must not save');}};
 t.mock.method(User,'findOne',async()=>account);const post=await serve(t);
 for(const extra of [{},{otpExpires:new Date(0)},{otpExpires:new Date(Date.now()+60000),status:'deleted'}]){
  account={...account,...extra};const res=await post('/verify-otp',{email:account.email,otp:'1234'});assert.equal(res.status,extra.status?403:400);assert.ok(!(await res.json()).token);
 }
});
test('deleted staff account cannot login even with a matching local password',async t=>{
 t.mock.method(Staff,'findOne',async()=>({status:'deleted',provider:'local',verified:true,password:await bcrypt.hash('Valid1234',4)}));
 const post=await serve(t);assert.equal((await post('/login',{email:'deleted@example.test',password:'Valid1234'})).status,403);
});
test('OTP endpoint stops repeated guesses with 429',async t=>{
 const post=await serve(t);const responses=[];
 for(let i=0;i<7;i++)responses.push((await post('/verify-otp',{})).status);
 assert.ok(responses.includes(429));assert.equal(responses.at(-1),429);
});

