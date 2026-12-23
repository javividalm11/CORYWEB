import{spawn}from'node:child_process';
import{mkdir,writeFile}from'node:fs/promises';
import{resolve}from'node:path';
const pause=ms=>new Promise(r=>setTimeout(r,ms));
const out=resolve('previews/scroll-paint');await mkdir(out,{recursive:true});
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
 // Repeated forward/reverse sweeps include the sticky-iframe boundary.
 for(let pass=0;pass<3;pass++)for(const f of[0,.25,.5,.75,1,1.15,.95,.7,.4,0]){
  await run(`scrollTo(0,(document.querySelector('#skyline-intro').offsetHeight-innerHeight)*${f})`);await pause(80);
 }
 await run("scrollTo(0,document.querySelector('#skyline-intro').offsetHeight-innerHeight)");await pause(1600);
 const intro=await run(`(()=>{const f=document.querySelector('#skyline-frame'),w=f.contentWindow,d=f.contentDocument,n=d.querySelector('.pill');return{scroll:w.scrollY,progress:w.__skylineProgress,story:d.querySelector('#story').offsetHeight,height:w.innerHeight,blur:getComputedStyle(n).backdropFilter,cards:[...d.querySelectorAll('.card')].filter(c=>getComputedStyle(c).visibility==='visible').length,navOpacity:getComputedStyle(d.querySelector('#nav')).opacity}})()`);
 check('iframe has no second scroll',intro.scroll===0&&intro.story===intro.height);
 check('intro follows parent progress',intro.progress>.99);
 check('four cards and navigation remain visible',intro.cards===4&&Number(intro.navOpacity)===1);
 check('navigation avoids backdrop readback',intro.blur==='none');await shot('desktop-intro');
 for(const t of[0,2.37,4.02,6.08,7.76,8.86,2.37]){await run(`window.__ride.seek(${t})`);await pause(700)}
 for(let n=0;n<100;n++){if(await run('Math.abs(window.__ride.time-2.37)<.02'))break;await pause(150)}
 check('ride reaches chapter after reverse scroll',await run('Math.abs(window.__ride.time-2.37)<.02'));
 check('stage panels avoid backdrop readbacks',await run("['#counter','.quick-tools','#chapter-card'].every(s=>getComputedStyle(document.querySelector(s)).backdropFilter==='none')"));
 await shot('desktop-ride');
 await send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});
 await run("scrollTo(0,document.querySelector('#skyline-intro').offsetHeight-innerHeight)");await pause(1800);await shot('mobile-intro');
 check('no horizontal overflow on mobile',await run('document.documentElement.scrollWidth<=innerWidth'));
 check('no JavaScript errors',errors.length===0);
 await writeFile(resolve(out,'checks.json'),JSON.stringify({checks,intro,errors},null,2));console.log(JSON.stringify({passed:checks.length,intro,out}));
}finally{ws?.close();browser.kill()}
