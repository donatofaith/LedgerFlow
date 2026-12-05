'use server';
import {requireOwner,findBusiness} from '../../../lib/business';
import {getDb} from '../../../lib/db';
import {sql} from 'drizzle-orm';
import {redirect,notFound} from 'next/navigation';
import {revalidatePath} from 'next/cache';
export async function saveBusiness(form:FormData){
 const owner=await requireOwner();
 const read=(key:string,max=200)=>{const value=String(form.get(key)??'').trim();if(value.length>max)throw new Error('Invalid field length');return value};
 const id=read('id'),name=read('name'),country=read('country',100),currency=read('currency',3).toUpperCase();
 if(!name||!country||!Intl.supportedValuesOf('currency').includes(currency))throw new Error('Enter a valid business name, country and currency');
 const email=read('email'),phone=read('phone'),address=read('address',1000),city=read('city'),state=read('state'),website=read('website'),registration=read('registration_id'),tax=read('tax_id');
 if(email&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))throw new Error('Invalid email');
 if(website&&!/^https?:\/\//i.test(website))throw new Error('Website must use HTTP or HTTPS');
 if(id){if(!await findBusiness(owner,id))notFound();await getDb().execute(sql`update business set name=${name},country=${country},currency=${currency},email=${email},phone=${phone},address=${address},city=${city},state=${state},website=${website},registration_id=${registration},tax_id=${tax},updated_at=now() where id=${id}::uuid and owner_id=${owner}`)}
 else{const created=await getDb().execute(sql`insert into business(owner_id,name,country,currency,email,phone,address,city,state,website,registration_id,tax_id) values(${owner},${name},${country},${currency},${email},${phone},${address},${city},${state},${website},${registration},${tax}) returning id`);revalidatePath('/workspace');redirect('/workspace?business='+String(created.rows[0].id))}
 revalidatePath('/workspace/businesses');redirect('/workspace/businesses')
}
