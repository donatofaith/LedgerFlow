import {headers} from 'next/headers';
import {getAuth} from '../../../../lib/auth';
import {findBusiness} from '../../../../lib/business';
import {getDb} from '../../../../lib/db';
import {sql} from 'drizzle-orm';
import {readLogo} from '../../../../lib/logo-storage';
export const runtime='nodejs';
export const dynamic='force-dynamic';
export async function GET(request:Request){const session=await getAuth().api.getSession({headers:await headers()});if(!session?.user.emailVerified)return new Response('Unauthorized',{status:401});const business=new URL(request.url).searchParams.get('business')??'',owner=session.user.id;if(!await findBusiness(owner,business))return new Response('Not found',{status:404});const row=(await getDb().execute(sql`select logo_key from business where id=${business}::uuid and owner_id=${owner}`)).rows[0];if(!row?.logo_key)return new Response('Not found',{status:404});try{const logo=await readLogo(business,row.logo_key);return new Response(new Uint8Array(logo),{headers:{'Content-Type':'image/png','Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff','Content-Security-Policy':"default-src 'none'"}})}catch{return new Response('Logo unavailable',{status:503})}}
