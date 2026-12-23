import{spawn}from'node:child_process';
import{mkdir,writeFile}from'node:fs/promises';
import{resolve}from'node:path';
const pause=ms=>new Promise(r=>setTimeout(r,ms));
const out=resolve('previews/chatbot');await mkdir(out,{recursive:true});
const browser=spawn('C:/Program Files/Google/Chrome/Application/chrome.exe',['--headless','--no-first-run','--remote-debugging-port=9277','--user-data-dir='+resolve('.qa/scroll-paint-profile')],{windowsHide:true,stdio:'ignore'});
let ws;const errors=[],checks=[];
try{
 let tab;for(let n=0;n<80;n++){try{tab=(await(await fetch('http://127.0.0.1:9277/json')).json()).find(t=>t.type==='page');if(tab)break}catch{}await pause(200)}
 ws=new WebSocket(tab.webSocketDebuggerUrl);await new Promise(r=>ws.addEventListener('open',r,{once:true}));
 let id=0;const pending=new Map();ws.addEventListener('message',e=>{const d=JSON.parse(e.data);if(d.id){pending.get(d.id)?.(d);pending.delete(d.id)}if(d.method==='Runtime.exceptionThrown')errors.push(d.params.exceptionDetails)});
 const send=(method,params={})=>new Promise((r,j)=>{const n=++id,t=setTimeout(()=>j(Error(method+' timeout')),30000);pending.set(n,d=>{clearTimeout(t);d.error?j(Error(JSON.stringify(d.error))):r(d.result)});ws.send(JSON.stringify({id:n,method,params}))});
 const run=async expression=>{const r=await send('Runtime.evaluate',{expression,awaitPromise:true,returnByValue:true});if(r.exceptionDetails)throw Error(JSON.stringify(r.exceptionDetails));return r.result.value};
 const check=(label,value)=>{checks.push({label,passed:!!value});if(!value)throw Error(label)};
 const shot=async name=>{const s=await send('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});await writeFile(resolve(out,name+'.png'),Buffer.from(s.data,'base64'))};
 await send('Page.enable');await send('Runtime.enable');await send('Emulation.setDeviceMetricsOverride',{width:1440,height:900,deviceScaleFactor:1,mobile:false});
 await send('Page.navigate',{url:'http://127.0.0.1:4174/'});await pause(8000);
 check('normal motion enabled',await run("!matchMedia('(prefers-reduced-motion: reduce)').matches"));


 let fail=false;const requests=[];
 await send('Fetch.enable',{patterns:[{urlPattern:'*/api/guide',requestStage:'Request'}]});
 ws.addEventListener('message',async e=>{const d=JSON.parse(e.data);if(d.method!=='Fetch.requestPaused')return;const p=d.params,isPost=p.request.method==='POST';if(isPost)requests.push(JSON.parse(p.request.postData));const body=isPost?(fail?{error:'unavailable'}:{answer:'Cory serves Central Florida. Please call (407) 744-7370.'}):{enabled:true};await send('Fetch.fulfillRequest',{requestId:p.requestId,responseCode:isPost&&fail?503:200,responseHeaders:[{name:'Content-Type',value:'application/json'}],body:Buffer.from(JSON.stringify(body)).toString('base64')});});
 check('floating chat button visible over skyline',await run("(()=>{const b=document.querySelector('#chat-toggle'),r=b.getBoundingClientRect();return r.width>0&&r.bottom<=innerHeight&&!b.closest('#ui')})()"));
 await run("document.querySelector('#chat-toggle').click()");
 check('chat toggles open with correct accessibility state',await run("!document.querySelector('#guide').hidden&&document.querySelector('#chat-toggle').getAttribute('aria-expanded')==='true'"));
 await run("askGuide('Where does Cory work?')");check('Gemini response rendered',await run("document.querySelector('#messages').lastElementChild.textContent.includes('Central Florida')"));
 await run("askGuide('And his phone number?')");check('follow-up includes previous exchange',requests.length===2&&requests[1].history.length===2&&requests[1].history[0].role==='user');
 fail=true;await run("askGuide('Tell me about buyers')");check('temporary failure is labeled and form re-enabled',await run("document.querySelector('#guide-mode').textContent.includes('unavailable')&&!document.querySelector('#guide-form button').disabled"));
 fail=false;await run("askGuide('Where is Cory based?')");check('chat retries after temporary failure',await run("document.querySelector('#guide-mode').textContent.startsWith('AI assistant')&&document.querySelector('#messages').lastElementChild.textContent.includes('Central Florida')"));
 await shot('desktop-chat');
 await send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});await pause(300);
 check('mobile chat and input fit viewport',await run("(()=>{const d=document.querySelector('#guide').getBoundingClientRect(),f=document.querySelector('#guide-form').getBoundingClientRect();return d.top>=0&&d.right<=innerWidth&&d.bottom<=innerHeight&&f.bottom<=d.bottom})()"));await shot('mobile-chat');
 await run("document.querySelector('#guide-close').click()");check('close synchronizes floating button',await run("document.querySelector('#guide').hidden&&document.querySelector('#chat-toggle').getAttribute('aria-expanded')==='false'"));
 check('no JavaScript errors',errors.length===0);
 await writeFile(resolve(out,'checks.json'),JSON.stringify({checks,errors},null,2));console.log(JSON.stringify({passed:checks.length,out}));
}finally{ws?.close();browser.kill()}
