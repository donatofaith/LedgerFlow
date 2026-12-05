'use server';
import {sql} from 'drizzle-orm';
import {notFound,redirect} from 'next/navigation';
import {requireOwner,findBusiness} from '../../../lib/business';
import {getDb} from '../../../lib/db';
import {payrollTotals} from '../../../lib/payroll.mjs';
const uuid=/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
function field(f:FormData,k:string,max=200){const v=String(f.get(k)??'').trim();if(v.length>max)throw Error('Field too long');return v}
function date(f:FormData,k:string){const v=field(f,k,10);if(!/^\d{4}-\d{2}-\d{2}$/.test(v)||!Number.isFinite(Date.parse(v))||new Date(v).toISOString().slice(0,10)!==v)throw Error('Invalid date');return v}
async function context(f:FormData){const owner=await requireOwner(),business=field(f,'business');if(!await findBusiness(owner,business))notFound();return {owner,business}}
const url=(b:string,id:string)=>'/workspace/payroll?business='+b+'&view='+id;
export async function savePayslip(f:FormData){
 const {owner,business}=await context(f),id=field(f,'id'),employee=field(f,'employee'),currency=field(f,'currency',3),period=field(f,'period_type'),start=date(f,'period_start'),end=date(f,'period_end'),paid=date(f,'payment_date'),notes=field(f,'notes',4000);
 if(id&&!uuid.test(id)||!uuid.test(employee)||!['weekly','monthly','custom'].includes(period)||end<start||!Intl.supportedValuesOf('currency').includes(currency))throw Error('Invalid payroll details');
 const t=payrollTotals(field(f,'basic',30),JSON.parse(field(f,'earnings',100000)),JSON.parse(field(f,'deductions',100000)),currency);
 const result=await getDb().transaction(async tx=>{
 const e=await tx.execute(sql`select id from employee where id=${employee}::uuid and business_id=${business}::uuid and owner_id=${owner} and archived_at is null and employment_status='active' and currency=${currency} for share`);if(!e.rows.length)throw Error('Select an active employee with matching currency');
 if(id){const r=await tx.execute(sql`update payslip set employee_id=${employee}::uuid,currency=${currency},period_type=${period},period_start=${start}::date,period_end=${end}::date,payment_date=${paid}::date,basic_minor=${t.basic_minor}::bigint,earnings=${JSON.stringify(t.earnings)}::jsonb,deductions=${JSON.stringify(t.deductions)}::jsonb,gross_minor=${t.gross_minor}::bigint,deduction_minor=${t.deduction_minor}::bigint,net_minor=${t.net_minor}::bigint,notes=${notes},updated_at=now() where id=${id}::uuid and business_id=${business}::uuid and owner_id=${owner} and state='draft' returning id`);if(!r.rows.length)notFound();return id}
 const r=await tx.execute(sql`insert into payslip(business_id,owner_id,employee_id,currency,period_type,period_start,period_end,payment_date,basic_minor,earnings,deductions,gross_minor,deduction_minor,net_minor,notes) values(${business}::uuid,${owner},${employee}::uuid,${currency},${period},${start}::date,${end}::date,${paid}::date,${t.basic_minor}::bigint,${JSON.stringify(t.earnings)}::jsonb,${JSON.stringify(t.deductions)}::jsonb,${t.gross_minor}::bigint,${t.deduction_minor}::bigint,${t.net_minor}::bigint,${notes}) returning id`);return String(r.rows[0].id)
 });redirect(url(business,result))
}
export async function issuePayslip(f:FormData){const {owner,business}=await context(f),id=field(f,'id');if(!uuid.test(id))notFound();await getDb().transaction(async tx=>{
 const row=(await tx.execute(sql`select p.id,p.state,p.currency,p.period_type,p.period_start::text,p.period_end::text,p.payment_date::text,p.basic_minor::text,p.earnings,p.deductions,p.gross_minor::text,p.deduction_minor::text,p.net_minor::text,p.notes,e.archived_at,e.employment_status,e.currency as employee_currency,jsonb_build_object('name',e.name,'staff_id',e.staff_id,'job_title',e.job_title,'department',e.department,'employment_type',e.employment_type) as employee,jsonb_build_object('name',b.name,'address',b.address,'country',b.country,'brand_primary',b.brand_primary) as business from payslip p join employee e on e.id=p.employee_id and e.business_id=p.business_id and e.owner_id=p.owner_id join business b on b.id=p.business_id and b.owner_id=p.owner_id where p.id=${id}::uuid and p.business_id=${business}::uuid and p.owner_id=${owner} for update of p,e`)).rows[0];if(!row)notFound();if(row.state!=='draft')return;if(row.archived_at||row.employment_status!=='active'||row.employee_currency!==row.currency)throw Error('Employee is no longer eligible');
 const seq=(await tx.execute(sql`insert into document_sequence(business_id,owner_id,kind,prefix,next_number) values(${business}::uuid,${owner},'payslip','PAY',2) on conflict(business_id,kind) do update set next_number=document_sequence.next_number+1 where document_sequence.owner_id=${owner} returning prefix,next_number-1 as n`)).rows[0];if(!seq)throw Error('Number allocation failed');const number=String(seq.prefix)+'-'+String(seq.n).padStart(6,'0');
 await tx.execute(sql`update payslip set state='issued',number=${number},snapshot=${JSON.stringify({...row,number})}::jsonb,issued_at=now(),updated_at=now() where id=${id}::uuid and business_id=${business}::uuid and owner_id=${owner} and state='draft'`)
 });redirect(url(business,id))}
