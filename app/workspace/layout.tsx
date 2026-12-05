import {Fraunces,Manrope} from 'next/font/google';
import {Suspense} from 'react';
import {requireOwner,listBusinesses} from '../../lib/business';
import WorkspaceNav from './nav';
const fraunces=Fraunces({subsets:['latin'],display:'swap',variable:'--workspace-display'});
const manrope=Manrope({subsets:['latin'],display:'swap',variable:'--workspace-body'});
export const dynamic='force-dynamic';
export default async function WorkspaceLayout({children}:{children:React.ReactNode}){const owner=await requireOwner(),businesses=await listBusinesses(owner);return <div className={`workspace-shell ${fraunces.variable} ${manrope.variable}`}><Suspense fallback={<div className="workspace-nav">ledgerflow.</div>}><WorkspaceNav businesses={businesses}/></Suspense><div className="min-w-0">{children}</div></div>}
