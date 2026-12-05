import 'server-only';
import {betterAuth} from 'better-auth';
import {emailOTP} from 'better-auth/plugins';
import {Pool} from 'pg';
import {sendAuthEmail} from './email';
let instance: ReturnType<typeof createAuth> | undefined;
export function getAuth(){return instance ??= createAuth()}
function createAuth(){
 const connectionString=process.env.DATABASE_URL;
 const secret=process.env.BETTER_AUTH_SECRET;
 const baseURL=process.env.BETTER_AUTH_URL;
 if(!connectionString || !secret || secret.length<32 || !baseURL) throw new Error('Authentication environment is incomplete');
 return betterAuth({database:new Pool({connectionString,max:5}),secret,baseURL,trustedOrigins:['https://ledgerflow-preview.vercel.app','https://ledgerflow-preview-donato-faiths-projects.vercel.app'],emailAndPassword:{enabled:true,minPasswordLength:12,requireEmailVerification:true,resetPasswordTokenExpiresIn:1800,revokeSessionsOnPasswordReset:true,sendResetPassword:async ({user,url})=>{await sendAuthEmail(user.email,'reset',url,user.name)}},emailVerification:{sendOnSignUp:false,autoSignInAfterVerification:false,expiresIn:600,sendVerificationEmail:async ({user,url})=>{await sendAuthEmail(user.email,'verify',url,user.name)}},plugins:[emailOTP({overrideDefaultEmailVerification:true,sendVerificationOnSignUp:false,otpLength:8,expiresIn:600,allowedAttempts:5,storeOTP:'hashed',async sendVerificationOTP({email,otp,type}){if(type!=='email-verification')throw Error('Unsupported verification purpose');const pool=new Pool({connectionString,max:1});try{const r=await pool.query('select name from "user" where email=$1 and "emailVerified"=false',[email]);if(!r.rows.length)return;const link=new URL('/auth/verify',baseURL);link.searchParams.set('email',email);link.hash=new URLSearchParams({code:otp}).toString();await sendAuthEmail(email,'verify',link.toString(),String(r.rows[0].name),otp)}finally{await pool.end()}}})],session:{expiresIn:60*60*24*7},rateLimit:{enabled:true,window:60,max:30}});
}
