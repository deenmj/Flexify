import assert from 'node:assert/strict';
import {test} from 'node:test';
import express from 'express';
import {isPrivatePath,serializeJsonLd} from '../../flexify-app/src/utils/seoPolicy.mjs';
import {apiIndexing} from '../middleware/apiIndexing.js';

test('private account/edit/API routes are never classified as public browse/detail routes',()=>{
  for(const path of ['/','/auth','/register','/forgot-password','/reset-password','/google-success','/profile','/dashboard','/dashboard/vehicle/123','/dashboard-verified','/admin','/ADMIN/users','/staff','/subadmin','/ceo-master-portal','/notifications','/list-vehicle','/vehicles/edit/123','/api','/api/vehicles']) assert.equal(isPrivatePath(path),true,path);
  for(const path of ['/home','/explore','/buy','/buy/123','/vehicles/toyota--123','/about','/faq','/how-it-works','/guides','/guides/first-time-car-rental-checklist','/contact','/privacy-policy','/terms-and-conditions']) assert.equal(isPrivatePath(path),false,path);
});
test('listing JSON-LD survives parsing without allowing an embedded closing script tag',()=>{
  const value={name:'Vehicle </script><script>alert(1)</script>',description:'A & B > C\u2028next\u2029line'};
  const serialized=serializeJsonLd(value);
  assert.ok(!serialized.includes('<'));assert.ok(!serialized.includes('>'));assert.ok(!serialized.includes('&'));
  assert.deepEqual(JSON.parse(serialized),value);
});
test('API responses receive the noindex HTTP header while public non-API responses do not',async t=>{
  const app=express();app.use('/api',apiIndexing);
  app.get('/api/example',(_req,res)=>res.json({ok:true}));
  app.get('/public',(_req,res)=>res.send('Public'));
  const server=app.listen(0,'127.0.0.1');await new Promise(resolve=>server.once('listening',resolve));
  t.after(async()=>{server.closeAllConnections();await new Promise(resolve=>server.close(resolve));});
  const base='http://127.0.0.1:'+server.address().port;
  assert.equal((await fetch(base+'/api/example')).headers.get('x-robots-tag'),'noindex, nofollow');
  assert.equal((await fetch(base+'/api/missing')).headers.get('x-robots-tag'),'noindex, nofollow');
  assert.equal((await fetch(base+'/public')).headers.get('x-robots-tag'),null);
});
