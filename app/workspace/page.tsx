import {headers} from 'next/headers';
import {redirect} from 'next/navigation';
import {getAuth} from '../../lib/auth';
import SignOut from './sign-out';
export const dynamic='force-dynamic';
export default async function Workspace(){const session=await getAuth().api.getSession({headers:await headers()});if(!session)redirect('/auth');return <main className="max-w-5xl mx-auto p-8"><header className="flex justify-between items-center"><strong className="text-[#087f6b]">ledgerflow.</strong><SignOut/></header><h1 className="text-3xl font-bold mt-12">Welcome, {session.user.name}</h1><p className="mt-3 text-slate-600">Your business workspace is being prepared.</p></main>}
