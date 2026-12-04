import {createElement as h} from 'react';
import {Document,Page,Text,View,StyleSheet,renderToBuffer} from '@react-pdf/renderer';
import {headers} from 'next/headers';
import {sql} from 'drizzle-orm';
import {getAuth} from '../../../../../lib/auth';
import {getDb} from '../../../../../lib/db';
import {formatMinor} from '../../../../../lib/money.mjs';
export const runtime='nodejs';
export const dynamic='force-dynamic';
const uuid=/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
type Party={name?:string;address?:string;city?:string;state?:string;country?:string;email?:string;phone?:string;tax_id?:string;registration_id?:string;brand_primary?:string;brand_secondary?:string};
type Invoice={number:string;currency:string;issue_date:string;due_date:string;total_minor:string;business:Party;customer:Party;items:{description:string;quantity:string;price:string;discount:string;tax:string;amount_minor:string}[];notes:string;terms:string;instructions:string;payment_account?:Record<string,string>|null};
type Receipt={number:string;invoice_number:string;currency:string;amount_minor:string;remaining_minor:string;paid_on:string;method:string;reference:string;notes:string;invoice:Invoice};
const party=(p:Party)=>[p.name,p.address,[p.city,p.state,p.country].filter(Boolean).join(', '),p.email,p.phone,p.tax_id?'Tax ID: '+p.tax_id:'',p.registration_id?'Registration: '+p.registration_id:''].filter(Boolean).join('\n');
const safe=(c:unknown,fallback:string)=>typeof c==='string'&&/^#[0-9a-f]{6}$/i.test(c)?c:fallback;
export async function GET(request:Request,{params}:{params:Promise<{kind:string;id:string}>}){
const {kind,id}=await params,business=new URL(request.url).searchParams.get('business')??'';
if(!uuid.test(id)||!uuid.test(business)||!['invoice','receipt'].includes(kind))return new Response('Not found',{status:404});
const session=await getAuth().api.getSession({headers:await headers()});if(!session?.user.emailVerified)return new Response('Unauthorized',{status:401});const owner=session.user.id,db=getDb();
const result=kind==='invoice'?await db.execute(sql`select snapshot,state from invoice where id=${id}::uuid and business_id=${business}::uuid and owner_id=${owner} and state in ('issued','cancelled')`):await db.execute(sql`select r.snapshot,p.reversed_at from receipt r join invoice_payment p on p.id=r.payment_id and p.business_id=r.business_id and p.owner_id=r.owner_id where r.id=${id}::uuid and r.business_id=${business}::uuid and r.owner_id=${owner}`);
const row=result.rows[0];if(!row?.snapshot)return new Response('Not found',{status:404});
const receipt=kind==='receipt'?row.snapshot as Receipt:null,invoice=receipt?receipt.invoice:row.snapshot as Invoice,number=receipt?.number??invoice.number;
const primary=safe(invoice.business.brand_primary,'#087F6B'),secondary=safe(invoice.business.brand_secondary,'#2061C8');
const s=StyleSheet.create({page:{padding:42,fontSize:10,color:'#13263A',lineHeight:1.5},heading:{fontSize:26,color:primary,fontWeight:700},muted:{color:'#526574',fontSize:9},party:{marginTop:14,marginBottom:12},row:{flexDirection:'row',justifyContent:'space-between',borderBottomWidth:0.6,borderBottomColor:'#DCE6E8',paddingVertical:8,gap:8},description:{width:'48%'},amount:{width:'28%',textAlign:'right'},total:{backgroundColor:'#EDF5F3',padding:14,marginTop:16,color:primary,fontSize:13},label:{color:secondary,fontWeight:700,marginTop:12},footer:{position:'absolute',bottom:24,left:42,right:42,fontSize:8,color:'#526574'}});
const t=(value:string,style?:any)=>h(Text,{style},value);const line=(label:string,value:string)=>h(View,{style:s.row},t(label),t(value));const money=(n:string)=>formatMinor(n,invoice.currency);
const body=receipt?[line('Invoice',receipt.invoice_number),line('Paid on',receipt.paid_on),line('Method',receipt.method),line('Reference',receipt.reference||'—'),h(View,{style:s.total},t('Amount received: '+money(receipt.amount_minor)),t('Remaining at payment: '+money(receipt.remaining_minor))),t(receipt.notes)]:[line('Issue date',invoice.issue_date),line('Due date',invoice.due_date),...invoice.items.map((item,i)=>h(View,{key:i,style:s.row,wrap:false},t(item.description,s.description),t(item.quantity+' × '+item.price),t(money(item.amount_minor),s.amount))),h(View,{style:s.total},t('Total: '+money(invoice.total_minor))),...([['Payment account',invoice.payment_account?Object.entries(invoice.payment_account).map(([k,v])=>k.replaceAll('_',' ')+': '+v).join('\n'):''],['Payment instructions',invoice.instructions],['Notes',invoice.notes],['Terms',invoice.terms]] as const).filter(x=>x[1]).flatMap(([label,value])=>[t(label,s.label),t(value)])];
const doc=h(Document,{title:(receipt?'Receipt ':'Invoice ')+number},h(Page,{size:'A4',style:s.page},t(receipt?'PAYMENT RECEIPT':'INVOICE',s.heading),t(number,s.muted),...(row.state==='cancelled'||row.reversed_at?[t(receipt?'PAYMENT REVERSED — HISTORICAL RECEIPT':'CANCELLED',s.label)]:[]),h(View,{style:s.party},t('From',s.label),t(party(invoice.business)),t(receipt?'Received from':'Bill to',s.label),t(party(invoice.customer))),...body,h(Text,{style:s.footer,fixed:true,render:({pageNumber,totalPages}:{pageNumber:number;totalPages:number})=>number+'  ·  '+pageNumber+' / '+totalPages})));
const buffer=await renderToBuffer(doc);return new Response(new Uint8Array(buffer),{headers:{'Content-Type':'application/pdf','Content-Disposition':'attachment; filename="'+number.replace(/[^A-Za-z0-9-]/g,'_')+'.pdf"','Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'}});
}
