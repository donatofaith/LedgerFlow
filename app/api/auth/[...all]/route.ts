import {getAuth} from '../../../../lib/auth';
import {createHmac} from 'node:crypto';
import {getDb} from '../../../../lib/db';
import {sql} from 'drizzle-orm';
export const runtime='nodejs';
export async function GET(request:Request){return getAuth().handler(request)}
export async function POST(request:Request){
 if(new URL(request.url).pathname.endsWith('/email-otp/send-verification-otp')){
  let body: {email?:unknown;type?:unknown};try{body=await request.clone().json()}catch{return Response.json({message:'Invalid request'},{status:400})}
  if(body.type!=='email-verification'||typeof body.email!=='string'||body.email.length>254||!/^\S+@\S+\.\S+$/.test(body.email))return Response.json({message:'Invalid request'},{status:400});
  const secret=process.env.BETTER_AUTH_SECRET;if(!secret)return Response.json({message:'Verification unavailable'},{status:503});
  const hash=createHmac('sha256',secret).update(body.email.trim().toLowerCase()).digest('hex');
  const claim=await getDb().execute(sql`insert into auth_resend_guard(email_hash,next_allowed_at) values(${hash},now()+interval '60 seconds') on conflict(email_hash) do update set next_allowed_at=excluded.next_allowed_at where auth_resend_guard.next_allowed_at<=now() returning email_hash`);
  if(!claim.rows.length)return Response.json({message:'Wait 60 seconds before requesting another code'},{status:429,headers:{'Retry-After':'60'}});
 }
 return getAuth().handler(request)
}
