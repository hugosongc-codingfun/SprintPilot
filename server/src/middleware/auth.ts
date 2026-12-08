import passport from 'passport';
import { Strategy as LocalStrategy } from 'passport-local';
import { Strategy as JwtStrategy } from 'passport-jwt';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import type { Request, Response, RequestHandler } from 'express';
import { db } from '../db.js';
export type Identity = {id:string;email:string;name:string};
const secret = () => {const value=process.env.JWT_SECRET;if(!value || value.length<32 || value.startsWith('replace-with'))throw new Error('Set a random JWT_SECRET of at least 32 characters.');return value;};
export const cookieName='sprintpilot_session';
const options=()=>({httpOnly:true,secure:process.env.NODE_ENV==='production',sameSite:'lax' as const,path:'/'});
export function configurePassport(){
  passport.use(new LocalStrategy({usernameField:'email'},async(email,password,done)=>{
    try{const user=await db.user.findUnique({where:{email:email.trim().toLowerCase()}});
      if(!user || !(await bcrypt.compare(password,user.passwordHash)))return done(null,false,{message:'Invalid email or password.'});
      done(null,{id:user.id,email:user.email,name:user.name});
    }catch(e){done(e);}
  }));
  passport.use(new JwtStrategy({jwtFromRequest:(req:Request)=>req.cookies?.[cookieName]??null,secretOrKey:secret(),algorithms:['HS256'],issuer:'sprintpilot',audience:'sprintpilot-web'},async(payload,done)=>{
    try{if(typeof payload.sub!=='string')return done(null,false);
      const user=await db.user.findUnique({where:{id:payload.sub},select:{id:true,email:true,name:true}});done(null,user||false);
    }catch(e){done(e);}
  }));
}
export function issueSession(res:Response,id:string){res.cookie(cookieName,jwt.sign({},secret(),{subject:id,expiresIn:'8h',algorithm:'HS256',issuer:'sprintpilot',audience:'sprintpilot-web'}),{...options(),maxAge:8*60*60*1000});}
export function clearSession(res:Response){res.clearCookie(cookieName,options());}
export const requireAuth:RequestHandler=(req,res,next)=>{
  passport.authenticate('jwt',{session:false},(err:unknown,user:Identity|false)=>{
    if(err)return next(err);
    if(!user){res.status(401).json({error:'Please sign in again.'});return;}
    req.user=user;next();
  })(req,res,next);
};
export const identity=(req:Request)=>req.user as Identity;
