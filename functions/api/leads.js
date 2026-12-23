const json=(data,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
const email=value=>typeof value==='string'&&/^[^\s@<>\r\n]+@[^\s@<>\r\n]+\.[^\s@<>\r\n]+$/.test(value);
const configured=env=>Boolean(env.CF_EMAIL_API_TOKEN&&env.CF_ACCOUNT_ID&&email(env.LEAD_EMAIL_FROM)&&email(env.LEAD_EMAIL_TO)&&env.LEAD_LIMITER);
export function onRequestGet({env}){return json({enabled:configured(env)});}
export async function onRequestPost({request,env}){
 if(!configured(env))return json({error:'Email delivery is not configured'},503);
 if(request.headers.get('Origin')!==new URL(request.url).origin)return json({error:'Invalid origin'},403);
 if(!request.headers.get('Content-Type')?.startsWith('application/json'))return json({error:'JSON required'},415);
 if(Number(request.headers.get('Content-Length')||0)>16000)return json({error:'Request too large'},413);
 let input;try{const raw=await request.text();if(raw.length>16000)return json({error:'Request too large'},413);input=JSON.parse(raw);}catch{return json({error:'Invalid JSON'},400);}
 if(!input||!['inquiry','call'].includes(input.kind))return json({error:'Invalid request type'},400);
 const limits={name:100,email:200,phone:35,interest:100,message:3000,contact:200,date:10,time:100};
 for(const[key,max]of Object.entries(limits))if(input[key]!==undefined&&(typeof input[key]!=='string'||input[key].length>max))return json({error:'Invalid field'},400);
 if(!input.name?.trim()||/[\r\n]/.test(input.name))return json({error:'Your name is required'},400);
 if(input.kind==='inquiry'&&(!email(input.email)||!input.message?.trim()))return json({error:'A valid email and message are required'},400);
 if(input.kind==='call'&&(!input.contact?.trim()||!/^\d{4}-\d{2}-\d{2}$/.test(input.date||'')||!input.time?.trim()))return json({error:'Contact details and a preferred time are required'},400);
 try{
  const gate=await env.LEAD_LIMITER.limit({key:request.headers.get('CF-Connecting-IP')||'unknown'});if(!gate.success)return json({error:'Too many requests. Please call or email Cory.'},429);
  const subject=input.kind==='call'?'New call request | Close With Cory':'New website inquiry | Close With Cory';
  const text=input.kind==='call'?`Name: ${input.name}\nContact: ${input.contact}\nPreferred day: ${input.date}\nPreferred time: ${input.time} Eastern Time\n\nThis is a request, not a confirmed appointment.`:`Name: ${input.name}\nEmail: ${input.email}\nPhone: ${input.phone||'Not provided'}\nInterest: ${input.interest||'General inquiry'}\n\n${input.message}`;
  const response=await fetch(`https://api.cloudflare.com/client/v4/accounts/${encodeURIComponent(env.CF_ACCOUNT_ID)}/email/sending/send`,{method:'POST',headers:{Authorization:`Bearer ${env.CF_EMAIL_API_TOKEN}`,'Content-Type':'application/json'},body:JSON.stringify({from:env.LEAD_EMAIL_FROM,to:[env.LEAD_EMAIL_TO],subject,text}),signal:AbortSignal.timeout(15000)});
  const data=await response.json();const result=data?.result;
  const accepted=result?.delivered?.includes(env.LEAD_EMAIL_TO)||result?.queued?.includes(env.LEAD_EMAIL_TO);
  if(!response.ok||!data.success||!result?.message_id||!accepted)return json({error:'Delivery could not be confirmed. Please contact Cory directly.'},502);
  return json({accepted:true});
 }catch{return json({error:'Delivery is temporarily unavailable. Please contact Cory directly.'},502);}
}
