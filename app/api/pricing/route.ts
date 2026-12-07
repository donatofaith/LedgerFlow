import {ngnQuote} from '../../../lib/fx';
import {convertNgnMinor} from '../../../lib/fx-math.mjs';
export const dynamic='force-dynamic';
export async function GET(){const q=await ngnQuote();if(!q)return Response.json({available:false},{status:503});return Response.json({available:true,updated:q.updated,professional:convertNgnMinor(500,q.rate),business:convertNgnMinor(1500,q.rate),professionalYear:convertNgnMinor(6000,q.rate),businessYear:convertNgnMinor(18000,q.rate)},{headers:{'Cache-Control':'public, max-age=300, stale-while-revalidate=60'}})}
