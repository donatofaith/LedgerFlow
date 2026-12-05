import './globals.css';
import type {ReactNode} from 'react';
export const metadata={title:'LedgerFlow',description:'Invoices and payslips',icons:{icon:'/brand/mark.svg'}};
export default function Layout({children}:{children:ReactNode}){return <html lang="en"><body>{children}</body></html>}
