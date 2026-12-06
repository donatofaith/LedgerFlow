import 'server-only';
import {headers} from 'next/headers';
import {redirect} from 'next/navigation';
import {getAuth} from './auth';
import {getDb} from './db';
import {sql} from 'drizzle-orm';
export async function requireOwner(){const session=await getAuth().api.getSession({headers:await headers()});if(!session?.user.emailVerified)redirect('/auth');return session.user.id}
export async function listBusinesses(owner:string){return (await getDb().execute(sql`select id,name,currency,country from business where owner_id=${owner} order by name,id`)).rows as {id:string,name:string,currency:string,country:string}[]}
export async function findBusiness(owner:string,id:string){if(!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id))return null;return (await getDb().execute(sql`select id,name,currency,country,email,phone,address,city,state,website,registration_id,tax_id,locale,timezone,date_format from business where id=${id}::uuid and owner_id=${owner}`)).rows[0]??null}
