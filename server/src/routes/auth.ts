import { Router } from 'express';
import passport from 'passport';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { rateLimit } from 'express-rate-limit';
import { db } from '../db.js';
import { route } from '../middleware/http.js';
import { clearSession, identity, issueSession, requireAuth, type Identity } from '../middleware/auth.js';
const router=Router();
const limiter=rateLimit({windowMs:15*60*1000,limit:30,standardHeaders:true,legacyHeaders:false,message:{error:'Too many authentication attempts. Try again later.'}});
const email=z.string().trim().email().max(254).transform(v=>v.toLowerCase());
const password=z.string().min(8).max(72).refine(v=>Buffer.byteLength(v,'utf8')<=72,'Password is too long.');
router.post('/register',limiter,route(async(req,res)=>{
  const data=z.object({name:z.string().trim().min(1).max(80),email,password}).parse(req.body);
  const user=await db.user.create({data:{name:data.name,email:data.email,passwordHash:await bcrypt.hash(data.password,12)},select:{id:true,name:true,email:true}});
  issueSession(res,user.id);res.status(201).json(user);
}));
router.post('/login',limiter,(req,res,next)=>{
  const parsed=z.object({email,password:z.string().min(1).max(72)}).safeParse(req.body);
  if(!parsed.success){res.status(400).json({error:'Enter a valid email and password.'});return;}
  req.body=parsed.data;
  passport.authenticate('local',{session:false},(err:unknown,user:Identity|false)=>{
    if(err)return next(err);if(!user){res.status(401).json({error:'Invalid email or password.'});return;}
    issueSession(res,user.id);res.json(user);
  })(req,res,next);
});
router.get('/me',requireAuth,(req,res)=>{res.json(identity(req));});
router.post('/logout',(_req,res)=>{clearSession(res);res.status(204).end();});
export default router;
