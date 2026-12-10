import assert from 'node:assert/strict';
import {test} from 'node:test';
import express from 'express';
import mongoose from 'mongoose';
import jwt from 'jsonwebtoken';
import {createContactRouter} from '../routes/contactRoutes.js';
import settingsRoutes from '../routes/settingsRoutes.js';
import Settings from '../models/Settings.js';
import User from '../models/User.js';
import Staff from '../models/Staff.js';
import sendEmail from '../utils/sendEmail.js';

mongoose.set('bufferCommands',false);
const valid={name:'Test Visitor',email:'visitor@example.test',subject:'Listing question',message:'Please check this listing.'};
async function contactApp(t,options) {
  const app=express();app.use(express.json());app.use('/contact',createContactRouter(options));
  const server=app.listen(0,'127.0.0.1'); await new Promise(resolve=>server.once('listening',resolve));
  t.after(async()=>{server.closeAllConnections();await new Promise(resolve=>server.close(resolve));});
  const url='http://127.0.0.1:'+server.address().port+'/contact';
  return body=>fetch(url,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
}
test('contact sends only to configured support inbox with escaped content and reply address',async t=>{
  let outgoing;
  const post=await contactApp(t,{readContact:async()=>({value:{email:'support@example.test'}}),send:async data=>{outgoing=data;return {messageId:'fixture'};}});
  const res=await post({...valid,name:'<Visitor>',subject:'<subject>',message:'<script>alert(1)</script>\nQuestion & details'});
  assert.equal(res.status,200);assert.match((await res.json()).message,/accepted for email delivery/);
  assert.equal(outgoing.to,'support@example.test');assert.deepEqual(outgoing.replyTo,{email:valid.email,name:'<Visitor>'});
  assert.ok(!outgoing.html.includes('<script>'));assert.match(outgoing.html,/&lt;script&gt;/);assert.match(outgoing.html,/<br>/);
});
test('contact validates missing/invalid fields and rejects recipient/header injection',async t=>{
  let sends=0;
  const post=await contactApp(t,{readContact:async()=>({value:{email:'support@example.test'}}),send:async()=>{sends++;return {};}});
  for(const body of [{...valid,email:'bad'},{...valid,subject:'Hi\r\nBcc: target@example.test'},{...valid,message:'short'},{...valid,to:'attacker@example.test'}, {...valid,name:'x'.repeat(101)}]) {
    assert.equal((await post(body)).status,400);
  }
  assert.equal(sends,0);
});
test('contact reports unavailable configuration without inventing a recipient',async t=>{
  const post=await contactApp(t,{readContact:async()=>null,send:async()=>{throw Error('must not send');}});
  assert.equal((await post(valid)).status,503);
});
test('contact provider failure and database failure never return success',async t=>{
  const post=await contactApp(t,{readContact:async()=>({value:{email:'support@example.test'}}),send:async()=>null});
  assert.equal((await post(valid)).status,502);
  const unavailable=await contactApp(t,{readContact:async()=>{throw Error('offline');}});
  assert.equal((await unavailable(valid)).status,503);
});
test('contact rate limits repeat submissions',async t=>{
  const post=await contactApp(t,{readContact:async()=>({value:{email:'support@example.test'}}),send:async()=>({messageId:'fixture'})});
  for(let i=0;i<5;i++) assert.equal((await post(valid)).status,200);
  assert.equal((await post(valid)).status,429);
});
test('contact settings have empty defaults, reject invalid data and persist only for Super Admin',async t=>{
  process.env.JWT_SECRET='isolated-content-test';
  const id=new mongoose.Types.ObjectId(); let role='user', stored=null;
  const query=value=>({select(){return this;},then(resolve){return Promise.resolve(value).then(resolve);}});
  t.mock.method(User,'findById',()=>query({_id:id,role,status:'active',email:'actor@example.test'}));
  t.mock.method(Staff,'findOne',()=>query(null));
  t.mock.method(Settings,'findOne',async()=>stored);
  t.mock.method(Settings,'create',async data=>{stored={...data,save:async function(){return this;}};return stored;});
  const app=express();app.use(express.json());app.use('/settings',settingsRoutes);
  const server=app.listen(0,'127.0.0.1');await new Promise(resolve=>server.once('listening',resolve));
  t.after(async()=>{server.closeAllConnections();await new Promise(resolve=>server.close(resolve));});
  const url='http://127.0.0.1:'+server.address().port+'/settings/contact';
  assert.deepEqual(await (await fetch(url)).json(),{email:'',phone:'',address:'',workingHours:''});
  const headers={'Content-Type':'application/json',Authorization:'Bearer '+jwt.sign({id},process.env.JWT_SECRET)};
  const data={email:'support@example.test',phone:'',address:'',workingHours:''};
  assert.equal((await fetch(url,{method:'PUT',headers,body:JSON.stringify(data)})).status,403);
  role='admin';assert.equal((await fetch(url,{method:'PUT',headers,body:JSON.stringify(data)})).status,403);
  role='superadmin';assert.equal((await fetch(url,{method:'PUT',headers,body:JSON.stringify({...data,email:'not email'})})).status,400);
  assert.equal((await fetch(url,{method:'PUT',headers,body:JSON.stringify(data)})).status,200);
  assert.deepEqual(await (await fetch(url)).json(),data);
});
test('Brevo adapter sends a verified configured sender plus replyTo and handles rejection',async t=>{
  const previous={key:process.env.BREVO_API_KEY,sender:process.env.BREVO_SENDER_EMAIL};
  process.env.BREVO_API_KEY='isolated-fixture-key';process.env.BREVO_SENDER_EMAIL='sender@example.test';
  t.after(()=>{for(const [key,value] of [['BREVO_API_KEY',previous.key],['BREVO_SENDER_EMAIL',previous.sender]]) value===undefined?delete process.env[key]:process.env[key]=value;});
  let payload, ok=true;
  t.mock.method(globalThis,'fetch',async(url,options)=>{
    assert.equal(url,'https://api.brevo.com/v3/smtp/email');payload=JSON.parse(options.body);
    assert.ok(options.signal);return {ok,json:async()=>ok?{messageId:'fixture'}:{message:'Fixture rejection'}};
  });
  assert.ok(await sendEmail({to:'support@example.test',subject:'Fixture',html:'<p>test</p>',replyTo:{email:valid.email,name:valid.name}}));
  assert.equal(payload.sender.email,'sender@example.test');assert.equal(payload.replyTo.email,valid.email);
  ok=false;assert.equal(await sendEmail({to:'support@example.test',subject:'Fixture',html:'test'}),null);
  delete process.env.BREVO_SENDER_EMAIL;
  assert.equal(await sendEmail({to:'support@example.test',subject:'Fixture',html:'test'}),null);
});

test('social settings are public to read and only Super Admin can persist or clear them',async t=>{
  process.env.JWT_SECRET='isolated-social-test';
  const id=new mongoose.Types.ObjectId();let role='user',stored=null;
  const query=value=>({select(){return this;},then(resolve,reject){return Promise.resolve(value).then(resolve,reject);}});
  t.mock.method(User,'findById',()=>query({_id:id,role,status:'active',email:'actor@example.test'}));
  t.mock.method(Staff,'findOne',()=>query(null));
  t.mock.method(Settings,'findOne',async()=>stored);
  t.mock.method(Settings,'create',async data=>{stored={...data,save:async function(){return this;}};return stored;});
  const app=express();app.use(express.json());app.use('/settings',settingsRoutes);
  const server=app.listen(0,'127.0.0.1');await new Promise(resolve=>server.once('listening',resolve));
  t.after(async()=>{server.closeAllConnections();await new Promise(resolve=>server.close(resolve));});
  const url='http://127.0.0.1:'+server.address().port+'/settings/social';
  const empty={facebook:'',instagram:'',x:'',linkedin:''};
  assert.deepEqual(await(await fetch(url)).json(),empty);
  assert.equal((await fetch(url,{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify(empty)})).status,401);
  const headers={'Content-Type':'application/json',Authorization:'Bearer '+jwt.sign({id},process.env.JWT_SECRET)};
  const links={facebook:'https://www.facebook.com/fixture-rentify',instagram:'https://www.instagram.com/fixture-rentify',x:'https://x.com/fixture-rentify',linkedin:'https://www.linkedin.com/company/fixture-rentify'};
  for(role of ['user','owner','staff','subadmin','admin']) assert.equal((await fetch(url,{method:'PUT',headers,body:JSON.stringify(links)})).status,403,role);
  role='superadmin';
  assert.equal((await fetch(url,{method:'PUT',headers,body:JSON.stringify(links)})).status,200);
  assert.deepEqual(await(await fetch(url)).json(),links);
  for(const invalid of ['javascript:alert(1)','https://facebook.com.evil.test/profile','https://user:password@facebook.com/profile','http://facebook.com/profile','https://facebook.com/','https://facebook.com:444/profile']) {
    assert.equal((await fetch(url,{method:'PUT',headers,body:JSON.stringify({...links,facebook:invalid})})).status,400,invalid);
    assert.deepEqual(await(await fetch(url)).json(),links,'invalid update cannot erase saved values');
  }
  assert.equal((await fetch(url,{method:'PUT',headers,body:JSON.stringify(empty)})).status,200);
  assert.deepEqual(await(await fetch(url)).json(),empty);
  stored.value={...empty,facebook:'javascript:alert(1)'};
  assert.deepEqual(await(await fetch(url)).json(),empty,'unsafe historical URLs never leave the public endpoint');
});
