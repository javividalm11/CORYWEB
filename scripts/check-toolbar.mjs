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

 await run('window.__ride.seek(0)');await pause(1000);
 for(const [name,width,height]of [['desktop',1440,900],['mobile',390,844]]){
 await send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:width<800});await pause(500);
 const state=await run("(()=>{const n=document.querySelector('.quick-tools'),r=n.getBoundingClientRect(),c=document.querySelector('#counter').getBoundingClientRect(),d=document.querySelector('.journey-dock').getBoundingClientRect(),buttons=[...n.querySelectorAll('button')].map(b=>b.getBoundingClientRect());return{aligned:Math.abs(c.top-r.top)<1&&Math.abs(c.bottom-r.bottom)<1,centered:Math.abs((d.left+d.right)/2-document.documentElement.clientWidth/2)<1,visible:getComputedStyle(document.querySelector('#counter')).display!=='none',horizontal:buttons.every(b=>Math.abs(b.top-buttons[0].top)<1),overflow:n.scrollWidth>n.clientWidth,right:r.right,bottom:r.bottom}})()");
 check(name+' centered dock',state.centered);if(width>820)check(name+' matching heights and edges',state.aligned);check(name+' horizontal toolbar',state.visible&&state.horizontal&&!state.overflow&&state.right<=width&&state.bottom<=height);await shot(name+'-toolbar');
 }
 check('no JavaScript errors',errors.length===0);
 await writeFile(resolve(out,'checks.json'),JSON.stringify({checks,errors},null,2));console.log(JSON.stringify({passed:checks.length,out}));
}finally{ws?.close();browser.kill()}
