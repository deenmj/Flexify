// Local-only browser harness. No server.js, database connection or real email transport.
import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import jwt from 'jsonwebtoken';
import Settings from '../../models/Settings.js';
import User from '../../models/User.js';
import Staff from '../../models/Staff.js';
import settingsRoutes from '../../routes/settingsRoutes.js';
import {createContactRouter} from '../../routes/contactRoutes.js';
import {apiIndexing} from '../../middleware/apiIndexing.js';

mongoose.set('bufferCommands',false);
process.env.JWT_SECRET='local-browser-fixture-only';
const app=express();app.use(cors({origin:'http://127.0.0.1:5173'}));app.use(express.json());
// Reserved CEO address matches the existing frontend guard; this is a fake local account.
const actor={_id:'640000000000000000000001',id:'640000000000000000000001',name:'Fixture Administrator',email:'admin@rentify.lk',role:'superadmin',status:'active',verified:true,rentWishlist:[],saleWishlist:[]};
const token=jwt.sign({id:actor._id},process.env.JWT_SECRET);
const query=value=>({select(){return this;},then(resolve,reject){return Promise.resolve(value).then(resolve,reject);}});
User.findById=()=>query(actor); Staff.findOne=()=>query(null); Staff.findById=()=>query(null);
const settings=new Map([['contact_info',{email:'support@example.test',phone:'',address:'',workingHours:''}]]);
const asDocument=(key,value)=>({key,value,markModified(){},async save(){settings.set(key,this.value);return this;}});
Settings.findOne=async({key})=>settings.has(key)?asDocument(key,structuredClone(settings.get(key))):null;
Settings.create=async({key,value})=>{settings.set(key,value);return asDocument(key,value);};
app.use('/api',apiIndexing);
const rental={_id:'640000000000000000000002',title:'Fixture rental car',make:'Toyota',model:'Aqua',year:2020,pricePerDay:5000,driverPricePerDay:0,transmission:'Automatic',fuelType:'Hybrid',seats:5,driverOption:'self-drive',status:'active',isActive:true,description:'Synthetic rental for local SEO verification.',photos:[],features:[],serviceType:['Car'],location:{coordinates:[80,7],address:'Fixture area'},district:'Fixture district',city:'Fixture city',owner:{_id:actor._id,name:'Fixture Owner',phone:'0770000000',email:'owner@example.test'}};
const sale={_id:'640000000000000000000003',title:'Fixture sale vehicle',make:'Toyota',model:'Aqua',year:2020,mileage:10000,askingPrice:4000000,condition:'Used',transmission:'Automatic',fuelType:'Hybrid',status:'Available',images:[],description:'Synthetic sale for local SEO verification.',listingType:'user',sellerDisplayName:'Fixture Seller',contactNumber:'0770000000',contactPreference:'both',location:{coordinates:[80,7],address:'Fixture area'}};
app.get('/api/vehicles/:id', (req,res)=>req.params.id.endsWith(rental._id)?res.json(rental):res.status(404).json({message:'Fixture vehicle not found'}));
app.get('/api/sales/vehicles/:id',(req,res)=>req.params.id===sale._id?res.json(sale):res.status(404).json({message:'Fixture sale not found'}));
const accepted=[];
app.get('/__fixture',(_req,res)=>res.json({settings:Object.fromEntries(settings),acceptedCount:accepted.length}));
app.post('/api/auth/login',(req,res)=>req.body.email==='tester@example.test'&&req.body.password==='FixtureOnly1!'?res.json({user:actor,token}):res.status(401).json({message:'Use fixture credentials'}));
app.get('/api/auth/me',(_req,res)=>res.json(actor));
app.use('/api/settings',settingsRoutes);
app.use('/api/contact',createContactRouter({send:async data=>{
  if(data.subject.includes('[fixture failure]')) return null;
  accepted.push({to:data.to,replyTo:data.replyTo,subject:data.subject});return {messageId:'local-fixture'};
}}));
app.get('/api/admin/stats',(_req,res)=>res.json({totalUsers:0,totalVehicles:0,activeVehicles:0,pendingVehicles:0,bookings:{total:0,pending:0,confirmed:0,byDistrict:{}},popularTypes:{},successRate:0}));
app.get('/api/admin/audit-logs',(_req,res)=>res.json({logs:[],total:0,pages:0,currentPage:1}));
app.get('/api/notifications/unread-count',(_req,res)=>res.json({unreadCount:0}));
app.get(['/api/vehicles/stats/public','/api/vehicles/stats'],(_req,res)=>res.json({totalActiveVehicles:0,totalOwners:0,totalUsers:0,totalDistricts:0}));
app.get('/api/vehicles',(_req,res)=>res.json({vehicles:[],pagination:{page:1,total:0,totalPages:0,limit:12}}));
app.get(['/api/admin/users','/api/admin/vehicles','/api/admin/bookings','/api/superadmin/staff','/api/sales/vehicles','/api/feedback'],(_req,res)=>res.json([]));
app.use((_req,res)=>res.status(404).json({message:'Fixture endpoint unavailable'}));
const server=app.listen(5001,'127.0.0.1',()=>console.log('Local browser fixture: http://127.0.0.1:5001'));
for(const signal of ['SIGINT','SIGTERM']) process.on(signal,()=>server.close(()=>process.exit(0)));
