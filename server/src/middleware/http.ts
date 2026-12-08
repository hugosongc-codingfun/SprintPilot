import type { Request, Response, NextFunction, RequestHandler } from 'express';
import { ZodError } from 'zod';
import { Prisma } from '@prisma/client';
export class HttpError extends Error { constructor(public status: number, message: string) { super(message); } }
export const route = (fn:(req:Request,res:Response,next:NextFunction)=>Promise<unknown>):RequestHandler => (req,res,next)=>{void fn(req,res,next).catch(next);};
export function errors(err:unknown,_req:Request,res:Response,_next:NextFunction) {
  if(err instanceof HttpError) {res.status(err.status).json({error:err.message});return;}
  if(err instanceof ZodError){res.status(400).json({error:err.issues.map(i=>`${i.path.join('.')}: ${i.message}`).join('; ')});return;}
  if(err instanceof Prisma.PrismaClientKnownRequestError){
    if(err.code==='P2002'){res.status(409).json({error:'That record already exists.'});return;}
    if(err.code==='P2025'){res.status(404).json({error:'Record not found.'});return;}
    if(err.code==='P2034'){res.status(409).json({error:'Another change was made concurrently. Refresh and retry.'});return;}
  }
  if(err && typeof err==='object' && 'code' in err && err.code==='LIMIT_FILE_SIZE'){res.status(413).json({error:'Attachments must be 4 MB or smaller.'});return;}
  if(err && typeof err==='object' && 'status' in err && (err.status===400 || err.status===413)){res.status(err.status).json({error:'Invalid or oversized request.'});return;}
  console.error('Request failed:',err instanceof Error?err.name:'unknown');res.status(500).json({error:'Something went wrong. Please try again.'});
}
