import {Suspense} from 'react';
import {requireOwner,listBusinesses} from '../../lib/business';
import WorkspaceNav from './nav';
export const dynamic='force-dynamic';
export default async function WorkspaceLayout({children}:{children:React.ReactNode}){const owner=await requireOwner(),businesses=await listBusinesses(owner);return <div className="workspace-shell"><Suspense fallback={<div className="workspace-nav">ledgerflow.</div>}><WorkspaceNav businesses={businesses}/></Suspense><div className="min-w-0">{children}</div></div>}
