import {decimal,currencyScale} from './money.mjs';
const limit=9000000000000000n;
export function payrollTotals(basic,earnings,deductions,currency){
 const scale=currencyScale(currency),base=decimal(basic,scale);
 function normalize(items){if(!Array.isArray(items)||items.length>100)throw Error('Maximum 100 entries per category');return items.map(item=>{const label=String(item.label??'').trim();if(!label||label.length>200)throw Error('Enter a description');const amount=decimal(item.amount,scale);return {label,amount:item.amount,amount_minor:amount.toString()}})}
 const e=normalize(earnings),d=normalize(deductions),gross=base+e.reduce((n,i)=>n+BigInt(i.amount_minor),0n),deduction=d.reduce((n,i)=>n+BigInt(i.amount_minor),0n),net=gross-deduction;
 if(gross>limit||deduction>limit)throw Error('Payroll amount exceeds limit');if(net<0n)throw Error('Deductions cannot exceed gross earnings');
 return {basic_minor:base.toString(),earnings:e,deductions:d,gross_minor:gross.toString(),deduction_minor:deduction.toString(),net_minor:net.toString()};
}
