'use server';
import {requireOwner,findBusiness} from '../../../lib/business';
import {getDb} from '../../../lib/db';
import {sql} from 'drizzle-orm';
import {notFound,redirect} from 'next/navigation';
export async function saveCustomer(form:FormData){
 const owner=await requireOwner();const read=(key:string,max=200)=>{const v=String(form.get(key)??'').trim();if(v.length>max)throw new Error('Invalid field length');return v};
 const business=read('business'),id=read('id');if(!await findBusiness(owner,business))notFound();
 const name=read('name'),contact=read('contact_name'),email=read('email'),phone=read('phone'),address=read('address',1000),city=read('city'),state=read('state'),country=read('country'),registration=read('registration_id'),tax=read('tax_id'),notes=read('notes',4000);
 if(!name||email&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))throw new Error('Invalid customer details');
 if(id){if(!/^[0-9a-f-]{36}$/i.test(id))notFound();const result=await getDb().execute(sql`update customer set name=${name},contact_name=${contact},email=${email},phone=${phone},address=${address},city=${city},state=${state},country=${country},registration_id=${registration},tax_id=${tax},notes=${notes},updated_at=now() where id=${id}::uuid and business_id=${business}::uuid and owner_id=${owner} and archived_at is null returning id`);if(!result.rows.length)notFound()}
 else await getDb().execute(sql`insert into customer(business_id,owner_id,name,contact_name,email,phone,address,city,state,country,registration_id,tax_id,notes) values(${business}::uuid,${owner},${name},${contact},${email},${phone},${address},${city},${state},${country},${registration},${tax},${notes})`);
 redirect('/workspace/customers?business='+business)
}
export async function archiveCustomer(form:FormData){const owner=await requireOwner(),business=String(form.get('business')),id=String(form.get('id'));if(!await findBusiness(owner,business)||! /^[0-9a-f-]{36}$/i.test(id))notFound();const restore=form.get('restore')==='yes';await getDb().execute(sql`update customer set archived_at=case when ${restore} then null else now() end,updated_at=now() where id=${id}::uuid and business_id=${business}::uuid and owner_id=${owner}`);redirect('/workspace/customers?business='+business)}
