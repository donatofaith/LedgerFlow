'use client';
import {authClient} from '../../lib/auth-client';
import {useState} from 'react';
export default function SignOut(){const [error,setError]=useState(false);return <div><button className="text-[#2061c8]" onClick={async()=>{try{const result=await authClient.signOut();if(result.error)throw new Error();window.location.assign('/auth')}catch{setError(true)}}}>Sign out</button>{error&&<p role="alert">Unable to sign out. Try again.</p>}</div>}
