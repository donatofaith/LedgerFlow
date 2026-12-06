import {checkoutEnabled,verifyCheckout} from '../../../../../lib/flutterwave';
export const runtime='nodejs';
export async function GET(req:Request){const query=new URL(req.url).searchParams;let result='pending';if(checkoutEnabled()&&query.get('transaction_id')&&query.get('tx_ref')){try{result=await verifyCheckout(query.get('transaction_id')!,query.get('tx_ref')!)}catch{result='pending'}}return Response.redirect(new URL('/workspace/billing?payment='+encodeURIComponent(result),process.env.BETTER_AUTH_URL!),303)}
