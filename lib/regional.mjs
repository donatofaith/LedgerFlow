import {currencyScale,formatMinor} from './money.mjs';
export function regionalMoney(value,currency,locale='en',display='code'){
 const scale=currencyScale(currency),n=BigInt(value),div=10n**BigInt(scale),abs=n<0n?-n:n,whole=abs/div,frac=(abs%div).toString().padStart(scale,'0');
 try{const formatter=new Intl.NumberFormat(locale,{style:'currency',currency,currencyDisplay:display,minimumFractionDigits:scale,maximumFractionDigits:scale});const parts=formatter.formatToParts(n<0n?-whole:whole);const digits=new Intl.NumberFormat(locale,{useGrouping:false,maximumFractionDigits:0});const result=parts.map(p=>p.type==='fraction'?Array.from(frac,d=>digits.format(Number(d))).join(''):p.value).join('');return n<0n&&whole===0n?formatter.formatToParts(-1n).map(p=>p.type==='integer'?digits.format(0):p.type==='fraction'?Array.from(frac,d=>digits.format(Number(d))).join(''):p.value).join(''):result}catch{return formatMinor(value,currency)}
}
export function regionalDate(value,format='YYYY-MM-DD'){if(typeof value!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(value))return String(value??'');const [y,m,d]=value.split('-');return format==='DD/MM/YYYY'?d+'/'+m+'/'+y:format==='MM/DD/YYYY'?m+'/'+d+'/'+y:value}
