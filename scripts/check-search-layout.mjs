import{spawn}from'node:child_process';
import{mkdir,writeFile}from'node:fs/promises';
import{resolve}from'node:path';
const pause=ms=>new Promise(r=>setTimeout(r,ms));
const out=resolve('previews/search');await mkdir(out,{recursive:true});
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


 await run("openDialog('search-dialog')");
 for(const[name,width,height]of[['desktop',1440,900],['laptop',1366,768],['short',1280,650],['mobile',390,844],['small-mobile',360,640],['landscape',844,390]]){
 await send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:width<900});await pause(300);
 const state=await run("(()=>{const d=document.querySelector('#search-dialog'),c=d.querySelector('.dialog-content'),r=d.getBoundingClientRect(),els=[...d.querySelectorAll('.btn,.close-dialog,.dialog-content>small')];return{overflow:d.scrollHeight-d.clientHeight,contentOverflow:c.scrollHeight-c.clientHeight,top:r.top,bottom:r.bottom,width:r.width,allVisible:els.every(e=>{const b=e.getBoundingClientRect();return b.top>=r.top&&b.bottom<=r.bottom&&b.right<=r.right&&b.left>=r.left})}})()");console.log(name,state);
 check(name+' complete search form without scroll',state.overflow<=1&&state.contentOverflow<=1&&state.top>=0&&state.bottom<=height&&state.allVisible);await shot(name+'-search');
 }
 check('navy background and serif title',await run("getComputedStyle(document.querySelector('#search-dialog')).backgroundColor==='rgb(20, 35, 67)'&&getComputedStyle(document.querySelector('#search-title')).fontFamily.includes('Playfair')"));
 check('no JavaScript errors',errors.length===0);
 await writeFile(resolve(out,'checks.json'),JSON.stringify({checks,errors},null,2));console.log(JSON.stringify({passed:checks.length,out}));
}finally{ws?.close();browser.kill()}
