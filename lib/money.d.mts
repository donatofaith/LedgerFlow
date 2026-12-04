export function currencyScale(currency:string):number;
export function decimal(value:string,scale:number):bigint;
export function invoiceTotals(items:{description:string;quantity:string;price:string;discount?:string;tax?:string}[],currency:string):{items:{description:string;quantity:string;price:string;discount:string;tax:string;amount_minor:string}[];total_minor:string};
export function formatMinor(value:string|bigint,currency:string):string;
export function invoiceStatus(state:string,total:string,paid:string,due:string,today:string):string;
