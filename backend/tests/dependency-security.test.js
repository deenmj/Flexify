import assert from 'node:assert/strict';
import {test} from 'node:test';
import {Readable,Writable} from 'node:stream';
import User from '../models/User.js';
import Staff from '../models/Staff.js';
import {cloudinaryStorage} from '../utils/cloudinaryStorage.js';

for(const Model of [User,Staff])test(Model.modelName+' save hashes passwords with current Mongoose middleware and preserves unchanged hashes',async t=>{
 let inserted;
 t.mock.method(Model.collection,'insertOne',async document=>{inserted=document;return {acknowledged:true,insertedId:document._id};});
 t.mock.method(Model.collection,'updateOne',async()=>({acknowledged:true,matchedCount:1,modifiedCount:1}));
 const document=new Model({name:'Fixture',email:'fixture@example.test',password:'Original123'});
 await document.save();assert.notEqual(inserted.password,'Original123');assert.equal(await document.matchPassword('Original123'),true);
 const hash=document.password;document.name='Changed';await document.save();assert.equal(document.password,hash);
 document.password='Updated123';await document.save();assert.notEqual(document.password,hash);assert.equal(await document.matchPassword('Updated123'),true);
});
test('Cloudinary adapter streams uploads with trusted options and supports Multer cleanup',async()=>{
 let options,body='',deleted;
 const client={uploader:{
  upload_stream(params,callback){options=params;return new Writable({write(chunk,_encoding,next){body+=chunk;next();},final(next){next();queueMicrotask(()=>callback(null,{public_id:params.folder+'/'+params.public_id,secure_url:'https://example.test/image.jpg',bytes:3}));}});},
  destroy:async id=>{deleted=id;}
 }};
 const storage=cloudinaryStorage(client,{folder:'fixture',allowed_formats:['jpg','png','jpeg','webp']});
 const file={stream:Readable.from(['abc'])};
 const result=await new Promise((resolve,reject)=>storage._handleFile({},file,(error,value)=>error?reject(error):resolve(value)));
 assert.equal(body,'abc');assert.equal(options.resource_type,'image');assert.deepEqual(options.allowed_formats,['jpg','png','jpeg','webp']);
 assert.equal(result.path,'https://example.test/image.jpg');assert.equal(result.size,3);assert.equal(file.filename,result.filename);
 await new Promise((resolve,reject)=>storage._removeFile({},result,error=>error?reject(error):resolve()));assert.equal(deleted,result.filename);
});
test('Cloudinary adapter reports stream failure once and cleans up a late cloud success',async()=>{
 let cloudCallback,calls=0,deleted;
 const client={uploader:{upload_stream(_options,callback){cloudCallback=callback;return new Writable({write(_chunk,_encoding,next){next(Error('stream failed'));}});},destroy:async id=>{deleted=id;}}};
 const file={stream:Readable.from(['data'])};const storage=cloudinaryStorage(client,{folder:'fixture'});
 await new Promise(resolve=>storage._handleFile({},file,error=>{calls++;assert.match(error.message,/stream failed/);resolve();}));
 cloudCallback(null,{public_id:file.filename});await new Promise(resolve=>setImmediate(resolve));assert.equal(calls,1);assert.equal(deleted,file.filename);
});
test('Cloudinary adapter propagates provider rejection and cleanup failures',async()=>{
 const client={uploader:{upload_stream(_options,callback){return new Writable({write(_chunk,_encoding,next){next();},final(next){next();queueMicrotask(()=>callback(Error('provider rejected')));}});},destroy:async()=>{throw Error('cleanup failed');}}};
 const storage=cloudinaryStorage(client,{folder:'fixture'});
 await new Promise(resolve=>storage._handleFile({},{stream:Readable.from(['x'])},error=>{assert.match(error.message,/provider rejected/);resolve();}));
 await new Promise(resolve=>storage._removeFile({},{filename:'fixture/id'},error=>{assert.match(error.message,/cleanup failed/);resolve();}));
});

