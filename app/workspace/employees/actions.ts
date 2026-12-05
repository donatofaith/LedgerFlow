'use server';
import {requireOwner,findBusiness} from '../../../lib/business';
import {getDb} from '../../../lib/db';
import {decimal,currencyScale} from '../../../lib/money.mjs';
import {sql} from 'drizzle-orm';
import {notFound,redirect} from 'next/navigation';
const uuid=/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
export async function saveEmployee(form:FormData){
 const owner=await requireOwner(),business=String(form.get('business')??''),id=String(form.get('id')??'');if(!await findBusiness(owner,business)||id&&!uuid.test(id))notFound();
 const read=(k:string,max=200)=>{const v=String(form.get(k)??'').trim();if(v.length>max)throw Error('Invalid field length');return v};
 const name=read('name'),staff=read('staff_id',80),email=read('email'),phone=read('phone'),address=read('address',1000),title=read('job_title'),department=read('department'),type=read('employment_type'),date=read('start_date'),status=read('employment_status'),currency=read('currency',3),bank=read('bank_name'),holder=read('account_holder'),number=read('account_number'),notes=read('notes',4000);
 if(!name||!staff||email&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||!['active','inactive','terminated'].includes(status)||!Intl.supportedValuesOf('currency').includes(currency)||date&&!/^\d{4}-\d{2}-\d{2}$/.test(date))throw Error('Invalid employee details');
 const salary=decimal(read('salary')||'0',currencyScale(currency)).toString(),db=getDb();
 if(id){const r=await db.execute(sql`update employee set name=${name},staff_id=${staff},email=${email},phone=${phone},address=${address},job_title=${title},department=${department},employment_type=${type},start_date=nullif(${date},'')::date,employment_status=${status},salary_minor=${salary}::bigint,currency=${currency},bank_name=${bank},account_holder=${holder},account_number=${number},notes=${notes},updated_at=now() where id=${id}::uuid and business_id=${business}::uuid and owner_id=${owner} and archived_at is null returning id`);if(!r.rows.length)notFound()}
 else await db.execute(sql`insert into employee(business_id,owner_id,name,staff_id,email,phone,address,job_title,department,employment_type,start_date,employment_status,salary_minor,currency,bank_name,account_holder,account_number,notes) values(${business}::uuid,${owner},${name},${staff},${email},${phone},${address},${title},${department},${type},nullif(${date},'')::date,${status},${salary}::bigint,${currency},${bank},${holder},${number},${notes})`);
 redirect('/workspace/employees?business='+business)
}
export async function archiveEmployee(form:FormData){const owner=await requireOwner(),business=String(form.get('business')),id=String(form.get('id'));if(!await findBusiness(owner,business)||!uuid.test(id))notFound();const r=await getDb().execute(sql`update employee set archived_at=case when ${form.get('restore')==='yes'} then null else now() end,updated_at=now() where id=${id}::uuid and business_id=${business}::uuid and owner_id=${owner} returning id`);if(!r.rows.length)notFound();redirect('/workspace/employees?business='+business)}
