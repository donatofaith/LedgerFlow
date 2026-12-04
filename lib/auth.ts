import 'server-only';
import {betterAuth} from 'better-auth';
import {Pool} from 'pg';
import {sendAuthEmail} from './email';
let instance: ReturnType<typeof createAuth> | undefined;
export function getAuth(){return instance ??= createAuth()}
function createAuth(){
 const connectionString=process.env.DATABASE_URL;
 const secret=process.env.BETTER_AUTH_SECRET;
 const baseURL=process.env.BETTER_AUTH_URL;
 if(!connectionString || !secret || secret.length<32 || !baseURL) throw new Error('Authentication environment is incomplete');
 return betterAuth({database:new Pool({connectionString,max:5}),secret,baseURL,emailAndPassword:{enabled:true,minPasswordLength:12,requireEmailVerification:true,resetPasswordTokenExpiresIn:1800,revokeSessionsOnPasswordReset:true,sendResetPassword:async ({user,url})=>{await sendAuthEmail(user.email,'reset',url)}},emailVerification:{sendOnSignUp:true,autoSignInAfterVerification:false,expiresIn:3600,sendVerificationEmail:async ({user,url})=>{await sendAuthEmail(user.email,'verify',url)}},session:{expiresIn:60*60*24*7},rateLimit:{enabled:true,window:60,max:30}});
}
