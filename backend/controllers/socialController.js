import {z} from 'zod';
import Settings from '../models/Settings.js';
import {normalizeSocialUrl,publicSocial} from '../utils/socialLinks.js';

export const getSocialLinks=async(_req,res)=>{
  try {const doc=await Settings.findOne({key:'social_links'});res.json(publicSocial(doc?.value));}
  catch {res.status(503).json({message:'Social links could not be loaded'});}
};
export const updateSocialLinks=async(req,res)=>{
  if(req.user.role!=='superadmin') return res.status(403).json({message:'Only Super Admin can update social links'});
  const schema=z.object({facebook:z.string(),instagram:z.string(),x:z.string(),linkedin:z.string()}).strict();
  const parsed=schema.safeParse(req.body);
  if(!parsed.success) return res.status(400).json({message:'Provide all four social fields; leave unavailable profiles empty.'});
  let values;
  try {values=Object.fromEntries(Object.entries(parsed.data).map(([key,value])=>[key,normalizeSocialUrl(value,key)]));}
  catch {return res.status(400).json({message:'Use the matching HTTPS social profile URL, or leave the field empty.'});}
  try {
    let doc=await Settings.findOne({key:'social_links'});
    if(doc){doc.value=values;await doc.save();}else{doc=await Settings.create({key:'social_links',value:values});}
    res.json(publicSocial(doc.value));
  } catch {res.status(503).json({message:'Social links could not be saved. Please try again.'});}
};
