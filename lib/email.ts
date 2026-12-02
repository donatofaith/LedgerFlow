import 'server-only';
export async function sendAuthEmail(to:string,kind:'verify'|'reset',url:string){
 const key=process.env.BREVO_API_KEY,from=process.env.AUTH_EMAIL_FROM;
 if(!key||!from)throw new Error('Email delivery is not configured');
 const subject=kind==='verify'?'Verify your LedgerFlow email':'Reset your LedgerFlow password';
 const response=await fetch('https://api.brevo.com/v3/smtp/email',{method:'POST',headers:{'api-key':key,'Content-Type':'application/json'},body:JSON.stringify({sender:{email:from,name:'LedgerFlow'},to:[{email:to}],subject,textContent:subject+'\n\n'+url+'\n\nIf you did not request this, ignore this email.'})});
 if(!response.ok)throw new Error('Email delivery failed');
}
