import express from 'express';
import rateLimit from 'express-rate-limit';
import { z } from 'zod';
import Settings from '../models/Settings.js';
import sendEmail from '../utils/sendEmail.js';

const email = z.string().trim().max(254).email();
const singleLine = max => z.string().trim().min(1).max(max).refine(value => !/[\r\n]/.test(value));
const contactSchema = z.object({name:singleLine(100), email, subject:singleLine(160), message:z.string().trim().min(10).max(5000)}).strict();
const escapeHtml = value => value.replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));

// Dependency injection supports isolated tests without real email/database writes.
export function createContactRouter({send=sendEmail, readContact=()=>Settings.findOne({key:'contact_info'})}={}) {
  const router=express.Router();
  router.use(rateLimit({windowMs:15*60*1000,limit:5,standardHeaders:true,legacyHeaders:false,message:{message:'Too many messages. Please try again later.'}}));
  router.post('/',async(req,res)=>{
    const parsed=contactSchema.safeParse(req.body);
    if(!parsed.success) return res.status(400).json({message:'Enter a valid name, email, subject and a message of 10–5000 characters.'});
    try {
      const setting=await readContact(), recipient=email.safeParse(setting?.value?.email);
      if(!recipient.success) return res.status(503).json({message:'Contact messaging is not configured yet. Please try again later.'});
      const data=parsed.data;
      const accepted=await send({
        to:recipient.data, subject:'[Rentify contact] '+data.subject, replyTo:{email:data.email,name:data.name},
        html:'<h1>Rentify contact message</h1><p><strong>From:</strong> '+escapeHtml(data.name)+' ('+escapeHtml(data.email)+
          ')</p><p><strong>Subject:</strong> '+escapeHtml(data.subject)+'</p><p>'+escapeHtml(data.message).replace(/\r?\n/g,'<br>')+'</p>',
      });
      if(!accepted) return res.status(502).json({message:'Your message could not be sent. Please try again later.'});
      res.status(200).json({message:'Your message was accepted for email delivery. Thank you for contacting Rentify.'});
    } catch {res.status(503).json({message:'Contact messaging is temporarily unavailable. Please try again later.'});}
  });
  return router;
}
export default createContactRouter();
