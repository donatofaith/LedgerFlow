import 'server-only';
import {convertNgnMinor,validRate} from './fx-math.mjs';
export async function ngnQuote(){try{const r=await fetch('https://open.er-api.com/v6/latest/USD',{next:{revalidate:3600},signal:AbortSignal.timeout(5000)} as RequestInit & {next:{revalidate:number}});if(!r.ok)return null;const d=await r.json();if(d.result!=='success'||d.base_code!=='USD'||!validRate(d.rates?.NGN,d.time_last_update_unix,Date.now()))return null;return {rate:Number(d.rates.NGN),updated:Number(d.time_last_update_unix)}}catch{return null}}
export async function ngnPrice(usdMinor:number){const quote=await ngnQuote();return quote?String(convertNgnMinor(usdMinor,quote.rate)):null}
