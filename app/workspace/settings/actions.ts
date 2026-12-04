'use server';
import {requireOwner,findBusiness} from '../../../lib/business';
import {getDb} from '../../../lib/db';
import {sql} from 'drizzle-orm';
import {notFound,redirect} from 'next/navigation';
export async function saveSettings(form:FormData){
 const owner=await requireOwner(),id=String(form.get('business'));if(!await findBusiness(owner,id))notFound();
 const primary=String(form.get('primary')),secondary=String(form.get('secondary')),locale=String(form.get('locale')),timezone=String(form.get('timezone')),date=String(form.get('date_format'));
 if(!/^#[0-9a-f]{6}$/i.test(primary)||!/^#[0-9a-f]{6}$/i.test(secondary)||!['YYYY-MM-DD','DD/MM/YYYY','MM/DD/YYYY'].includes(date))throw new Error('Invalid settings');
 try{if(!Intl.DateTimeFormat.supportedLocalesOf([locale]).length)throw new Error();new Intl.DateTimeFormat(locale,{timeZone:timezone})}catch{throw new Error('Invalid regional settings')}
 await getDb().execute(sql`update business set brand_primary=${primary},brand_secondary=${secondary},locale=${locale},timezone=${timezone},date_format=${date},updated_at=now() where id=${id}::uuid and owner_id=${owner}`);
 redirect('/workspace/settings?business='+id)
}
export async function saveBank(form:FormData){
 const owner=await requireOwner(),id=String(form.get('business'));if(!await findBusiness(owner,id))notFound();
 const read=(k:string)=>{const v=String(form.get(k)??'').trim();if(v.length>200)throw new Error('Invalid field length');return v};
 const label=read('label'),bank=read('bank'),holder=read('holder'),number=read('number'),routing=read('routing'),currency=read('currency'),account=read('account');
 if(!label||!bank||!holder||!number||!Intl.supportedValuesOf('currency').includes(currency))throw new Error('Invalid payment account');
 if(account){if(!/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(account))notFound();const result=await getDb().execute(sql`update business_payment_account set label=${label},bank_name=${bank},account_holder=${holder},account_number=${number},routing_details=${routing},currency=${currency} where id=${account}::uuid and business_id=${id}::uuid and owner_id=${owner} and archived_at is null returning id`);if(!result.rows.length)notFound()}
 else await getDb().execute(sql`insert into business_payment_account(business_id,owner_id,label,bank_name,account_holder,account_number,routing_details,currency) values(${id}::uuid,${owner},${label},${bank},${holder},${number},${routing},${currency})`);
 redirect('/workspace/settings?business='+id)
}
export async function archiveBank(form:FormData){const owner=await requireOwner(),id=String(form.get('business')),account=String(form.get('account'));if(!await findBusiness(owner,id)||! /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(account))notFound();await getDb().execute(sql`update business_payment_account set archived_at=now() where id=${account}::uuid and business_id=${id}::uuid and owner_id=${owner}`);redirect('/workspace/settings?business='+id)}

export async function saveNumbering(form:FormData){
 const owner=await requireOwner(),id=String(form.get('business'));if(!await findBusiness(owner,id))notFound();
 const kind=String(form.get('kind')),prefix=String(form.get('prefix')).trim(),next=String(form.get('next')).trim();
 if(!['invoice','receipt'].includes(kind)||! /^[A-Za-z0-9-]{1,20}$/.test(prefix)||! /^[1-9][0-9]{0,11}$/.test(next))throw new Error('Invalid document numbering');
 const result=await getDb().execute(sql`insert into document_sequence(business_id,owner_id,kind,prefix,next_number) values(${id}::uuid,${owner},${kind},${prefix},${next}::bigint) on conflict(business_id,kind) do update set prefix=excluded.prefix,next_number=excluded.next_number where document_sequence.owner_id=${owner} and document_sequence.next_number<=excluded.next_number returning kind`);
 if(!result.rows.length)throw new Error('Numbering cannot move backwards');
 redirect('/workspace/settings?business='+id)
}

export async function saveNumbering(form:FormData){
 const owner=await requireOwner(),business=String(form.get('business'));if(!await findBusiness(owner,business))notFound();
 const entries=(['invoice','receipt','payslip'] as const).map(kind=>({kind,prefix:String(form.get(kind)||'').trim()}));
 if(entries.some(e=>! /^[A-Za-z0-9-]{1,20}$/.test(e.prefix)))throw Error('Use 1–20 letters, numbers or hyphens for each prefix');
 await getDb().transaction(async tx=>{for(const e of entries){await tx.execute(sql`insert into document_sequence(business_id,owner_id,kind,prefix,next_number) values(${business}::uuid,${owner},${e.kind},${e.prefix},1) on conflict(business_id,kind) do update set prefix=excluded.prefix where document_sequence.owner_id=${owner}`)}});
 redirect('/workspace/settings?business='+business);
}
