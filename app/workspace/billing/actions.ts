'use server';
import {requireOwner} from '../../../lib/business';
import {beginCheckout} from '../../../lib/flutterwave';
import {redirect} from 'next/navigation';
export async function startCheckout(form:FormData){const owner=await requireOwner();let link:string;try{link=await beginCheckout(owner,String(form.get('plan')),String(form.get('currency')))}catch{redirect('/workspace/billing?payment=unavailable')}redirect(link)}
