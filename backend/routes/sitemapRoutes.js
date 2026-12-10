import express from 'express';
import {readFileSync} from 'node:fs';
import Vehicle from '../models/Vehicle.js';
import VehicleSale from '../models/VehicleSale.js';
import User from '../models/User.js';
import Staff from '../models/Staff.js';
const guides=JSON.parse(readFileSync(new URL('../data/publicGuides.json',import.meta.url),'utf8'));
export const publicPaths=['/home','/explore','/buy','/guides','/about','/faq','/how-it-works','/help','/contact','/privacy-policy','/terms-and-conditions',...guides.map(slug=>'/guides/'+slug)];
const escapeXml=value=>String(value).replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[char]));
export function renderSitemap(vehicles,sales){
  const entries=publicPaths.map(path=>({path}));
  for(const vehicle of vehicles){
    const base=[vehicle.make,vehicle.model,vehicle.year,vehicle.city||vehicle.district||'sri-lanka'].join('-').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/(^-|-$)+/g,'');
    entries.push({path:'/vehicles/'+base+'--'+vehicle._id,updated:vehicle.updatedAt});
  }
  for(const sale of sales)entries.push({path:'/buy/'+sale._id,updated:sale.updatedAt});
  if(entries.length>50000)throw Error('Sitemap requires pagination');
  return '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+entries.map(entry=>{
    const date=entry.updated?new Date(entry.updated):null;
    return '<url><loc>'+escapeXml('https://rentify.lk'+entry.path)+'</loc>'+(date&&!isNaN(date)?'<lastmod>'+date.toISOString()+'</lastmod>':'')+'</url>';
  }).join('')+'</urlset>';
}
const router=express.Router();
router.get('/sitemap.xml',async(_req,res)=>{
  try{
    const [users,staff]=await Promise.all([User.find({status:{$nin:['blocked','deleted']}}).distinct('_id'),Staff.find({status:{$nin:['blocked','deleted']}}).distinct('_id')]);
    const accounts=[...users,...staff];
    const [vehicles,sales]=await Promise.all([
      Vehicle.find({isActive:true,status:'active',owner:{$in:accounts}}).select('make model year city district _id updatedAt').lean(),
      VehicleSale.find({status:{$in:['Available','New']},listedBy:{$in:accounts}}).select('_id updatedAt').lean()
    ]);
    res.type('application/xml').send(renderSitemap(vehicles,sales));
  }catch{res.status(503).type('text/plain').send('Sitemap temporarily unavailable');}
});
export default router;
