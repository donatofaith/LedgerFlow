import Link from 'next/link';
import {notFound} from 'next/navigation';
import {requireOwner,listBusinesses} from '../../lib/business';
import SignOut from './sign-out';
export const dynamic='force-dynamic';
export default async function Workspace({searchParams}:{searchParams:Promise<{business?:string}>}){
 const owner=await requireOwner(), businesses=await listBusinesses(owner),{business}=await searchParams;
 const active=business?businesses.find(b=>b.id===business):businesses[0];if(business&&!active)notFound();
 return <main className="max-w-6xl mx-auto p-6 sm:p-10"><header className="flex justify-between items-center"><strong className="text-[#087f6b] text-xl">ledgerflow.</strong><SignOut/></header><div className="mt-10 flex flex-wrap gap-3 items-center justify-between"><h1 className="text-3xl font-bold">{active?.name??'Your workspace'}</h1><Link href="/workspace/businesses" className="text-[#2061c8] font-semibold">Manage businesses</Link></div>{active?<><nav aria-label="Switch business" className="flex flex-wrap gap-2 mt-5">{businesses.map(b=><Link key={b.id} aria-current={b.id===active.id?'page':undefined} className={'rounded-xl border px-4 py-3 '+(b.id===active.id?'bg-[#087f6b] text-white':'bg-white border-slate-200')} href={'/workspace?business='+b.id}>{b.name}</Link>)}</nav><section className="mt-8 rounded-2xl bg-white border border-slate-200 p-6"><h2 className="font-bold text-xl">Business overview</h2><p className="mt-2 text-slate-600">{active.country} · {active.currency}</p><Link className="inline-block mt-5 text-[#2061c8]" href={'/workspace/customers?business='+active.id}>Manage customers →</Link></section></>:<section className="mt-8 rounded-2xl bg-white border p-8"><h2 className="font-bold text-xl">Set up your first business</h2><p className="mt-2">Create a business profile before adding financial records.</p><Link className="inline-block mt-5 text-[#087f6b] font-bold" href="/workspace/businesses">Create business →</Link></section>}</main>
}
