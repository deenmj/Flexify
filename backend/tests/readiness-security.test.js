import assert from 'node:assert/strict';
import {test} from 'node:test';
import {readFileSync} from 'node:fs';
import express from 'express';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import Staff from '../models/Staff.js';
import Vehicle from '../models/Vehicle.js';
import VehicleSale from '../models/VehicleSale.js';
import sitemapRoutes,{renderSitemap,publicPaths} from '../routes/sitemapRoutes.js';
import settingsRoutes from '../routes/settingsRoutes.js';
import {authenticateSocket} from '../middleware/socketAuth.js';
import {imageFileFilter,validImageSignature} from '../utils/imageValidation.js';
import {sendSubadminAlert,sendRejectionEmail,sendApprovalEmail} from '../utils/notifier.js';
process.env.JWT_SECRET='isolated-readiness-secret';
const query=value=>({select(){return this;},lean:async()=>value,then(resolve,reject){return Promise.resolve(value).then(resolve,reject);}});
async function serve(t,router) {
  const app=express();app.use(express.json());app.use(router);
  app.use((err,_req,res,_next)=>res.status(err.status||400).json({message:err.message}));
  const server=app.listen(0,'127.0.0.1');await new Promise(resolve=>server.once('listening',resolve));
  t.after(async()=>{server.closeAllConnections();await new Promise(resolve=>server.close(resolve));});
  return 'http://127.0.0.1:'+server.address().port;
}
test('sitemap contains canonical public pages, guides, rental slugs and sale details with actual dates',()=>{
  const xml=renderSitemap([{_id:'rental',make:'Toyota',model:'A & B',year:2020,city:'Kandy',updatedAt:'2026-12-01'}],[{_id:'sale&1',updatedAt:'invalid'}]);
  assert.match(xml,/<loc>https:\/\/rentify.lk\/vehicles\/toyota-a-b-2020-kandy--rental<\/loc>/);
  assert.match(xml,/<loc>https:\/\/rentify.lk\/buy\/sale&amp;1<\/loc>/);
  assert.equal((xml.match(/<lastmod>/g)||[]).length,1);assert.match(xml,/2026-12-01T00:00:00.000Z/);
  assert.ok(publicPaths.includes('/privacy-policy'));assert.ok(!publicPaths.includes('/auth'));assert.ok(!publicPaths.includes('/profile'));
  const guides=JSON.parse(readFileSync(new URL('../data/publicGuides.json',import.meta.url),'utf8'));
  const frontend=readFileSync(new URL('../../flexify-app/src/data/guides.ts',import.meta.url),'utf8');
  const articles=JSON.parse(frontend.slice(frontend.indexOf('export const guides:Guide[]=')+'export const guides:Guide[]='.length,frontend.lastIndexOf('];')+1));
  assert.deepEqual(guides,articles.map(article=>article.slug));
  assert.equal(guides.length,9);for(const slug of guides)assert.ok(publicPaths.includes('/guides/'+slug));
  assert.throws(()=>renderSitemap([],Array.from({length:50000},()=>({_id:'sale'}))),/pagination/);
});
test('sitemap route only queries public listing statuses and eligible account ids',async t=>{
  const filters={};
  for(const [model,key,ids] of [[User,'users',['owner']],[Staff,'staff',['seller']]])t.mock.method(model,'find',filter=>{filters[key]=filter;return {distinct:async()=>ids};});
  t.mock.method(Vehicle,'find',filter=>{filters.rentals=filter;return query([]);});
  t.mock.method(VehicleSale,'find',filter=>{filters.sales=filter;return query([]);});
  const base=await serve(t,sitemapRoutes);const res=await fetch(base+'/sitemap.xml');
  assert.equal(res.status,200);assert.match(res.headers.get('content-type'),/application\/xml/);
  assert.deepEqual(filters.users,{status:{$nin:['blocked','deleted']}});assert.deepEqual(filters.staff,filters.users);
  assert.deepEqual(filters.rentals,{isActive:true,status:'active',owner:{$in:['owner','seller']}});
  assert.deepEqual(filters.sales,{status:{$in:['Available','New']},listedBy:{$in:['owner','seller']}});
});
test('sitemap database errors fail closed with 503 instead of a partial or private listing map',async t=>{
  t.mock.method(User,'find',()=>({distinct:async()=>{throw Error('private database details');}}));
  t.mock.method(Staff,'find',()=>({distinct:async()=>[]}));
  const res=await fetch(await serve(t,sitemapRoutes)+'/sitemap.xml');
  assert.equal(res.status,503);assert.equal(await res.text(),'Sitemap temporarily unavailable');
});
for(const status of ['active','blocked','deleted'])test('socket authentication enforces '+status+' account status',async t=>{
  const account={_id:'user',role:'user',status};
  t.mock.method(User,'findById',()=>query(account));
  const socket={handshake:{auth:{token:jwt.sign({id:'user'},process.env.JWT_SECRET)},headers:{}}};
  let error;await authenticateSocket(socket,err=>{error=err;});
  if(status==='active'){assert.equal(error,undefined);assert.equal(socket.user,account);}
  else{assert.match(error.message,/suspended/);assert.equal(socket.user,undefined);}
});
test('socket authentication rejects missing and invalid tokens',async()=>{
  for(const auth of [{},{token:'invalid'}]){let error;await authenticateSocket({handshake:{auth,headers:{}}},err=>{error=err;});assert.ok(error instanceof Error);}
});
test('uploads allow only JPEG/PNG/WebP and reject active formats and disguised memory files',()=>{
  for(const mime of ['image/jpeg','image/png','image/webp'])imageFileFilter(null,{mimetype:mime},(err,allowed)=>{assert.equal(err,null);assert.equal(allowed,true);});
  for(const mime of ['image/svg+xml','image/gif','text/html'])imageFileFilter(null,{mimetype:mime},(err,allowed)=>{assert.equal(err.status,400);assert.equal(allowed,false);});
  assert.equal(validImageSignature(Buffer.from('<svg onload="bad"/>'),'image/png'),false);
  assert.equal(validImageSignature(Buffer.from([137,80,78,71,13,10,26,10]),'image/png'),true);
  assert.equal(validImageSignature(Buffer.from([255,216,255]),'image/jpeg'),true);
  assert.equal(validImageSignature(Buffer.from('RIFF0000WEBP'),'image/webp'),true);
});
test('founder upload rejects regular users before parsing multipart input; superadmin rejects disguised files',async t=>{
  let role='user';
  t.mock.method(User,'findById',()=>query({_id:'user',role,status:'active'}));
  t.mock.method(Staff,'findById',()=>query(null));t.mock.method(Staff,'findOne',()=>query(null));
  const base=await serve(t,settingsRoutes);
  const headers={Authorization:'Bearer '+jwt.sign({id:'user'},process.env.JWT_SECRET)};
  let res=await fetch(base+'/founders',{method:'PUT',headers:{...headers,'Content-Type':'multipart/form-data; boundary=broken'},body:'invalid multipart'});
  assert.equal(res.status,403);
  role='superadmin';
  const data=new FormData();data.set('founders',JSON.stringify([{name:'Founder'}]));data.set('image_0',new Blob(['<svg/>'],{type:'image/png'}),'fake.png');
  res=await fetch(base+'/founders',{method:'PUT',headers,body:data});assert.equal(res.status,400);assert.match((await res.json()).message,/valid JPEG/);
});
test('moderation emails escape user HTML and attribute values without sending real email',async t=>{
  t.mock.method(User,'find',async()=>[{email:'admin@example.test'}]);
  const previous=[process.env.BREVO_API_KEY,process.env.BREVO_SENDER_EMAIL];
  process.env.BREVO_API_KEY='fixture';process.env.BREVO_SENDER_EMAIL='sender@example.test';
  t.after(()=>{for(const [index,key] of ['BREVO_API_KEY','BREVO_SENDER_EMAIL'].entries())if(previous[index]===undefined)delete process.env[key];else process.env[key]=previous[index];});
  const sent=[];t.mock.method(globalThis,'fetch',async(_url,options)=>{sent.push(JSON.parse(options.body));return {ok:true,json:async()=>({messageId:'fixture'})};});
  const attack='<img src=x onerror="bad()">';
  await sendSubadminAlert({subject:'Fixture',type:'Vehicle',details:{[attack]:attack},linkPath:'/admin'});
  await sendRejectionEmail({name:attack,email:'user@example.test'},'Vehicle',attack,attack);
  await sendApprovalEmail({name:attack,email:'user@example.test'},'Vehicle',attack);
  assert.equal(sent.length,3);for(const message of sent){assert.ok(!message.htmlContent.includes(attack));assert.match(message.htmlContent,/&lt;img/);assert.match(message.htmlContent,/&quot;bad\(\)&quot;/);}
});
