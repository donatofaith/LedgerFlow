import 'server-only';
import {betterAuth} from 'better-auth';
import {Pool} from 'pg';
let instance: ReturnType<typeof betterAuth> | undefined;
export function getAuth(){
 const connectionString=process.env.DATABASE_URL;
 const secret=process.env.BETTER_AUTH_SECRET;
 const baseURL=process.env.BETTER_AUTH_URL;
 if(!connectionString || !secret || secret.length<32 || !baseURL) throw new Error('Authentication environment is incomplete');
 return instance ??= betterAuth({database:new Pool({connectionString,max:5}),secret,baseURL,emailAndPassword:{enabled:true,minPasswordLength:12},session:{expiresIn:60*60*24*7},rateLimit:{enabled:true,window:60,max:30}});
}
