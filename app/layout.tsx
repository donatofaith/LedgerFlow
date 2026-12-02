import './globals.css';
import type {ReactNode} from 'react';
export const metadata={title:'LedgerFlow',description:'Invoices and payslips'};
export default function Layout({children}:{children:ReactNode}){return <html lang="en"><body>{children}</body></html>}
