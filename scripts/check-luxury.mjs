import{spawn}from'node:child_process';import{mkdir,writeFile}from'node:fs/promises';import{resolve}from'node:path';
const pause=ms=>new Promise(r=>setTimeout(r,ms)),out=resolve('previews/luxury');await mkdir(out,{recursive:true});
const browser=spawn('C:/Program Files/Google/Chrome/Application/chrome.exe',['--headless','--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-first-run','--remote-debugging-port=9277','--user-data-dir='+resolve('.qa/depth-profile')],{windowsHide:true,stdio:'ignore'});let ws;const checks=[],errors=[];
try{let tab;for(let n=0;n<80;n++){try{tab=(await(await fetch('http://127.0.0.1:9277/json')).json()).find(t=>t.type==='page');if(tab)break}catch{}await pause(200)}ws=new WebSocket(tab.webSocketDebuggerUrl);await new Promise(r=>ws.addEventListener('open',r,{once:true}));let id=0;const pending=new Map();ws.addEventListener('message',e=>{const d=JSON.parse(e.data);if(d.id){pending.get(d.id)?.(d);pending.delete(d.id)}if(d.method==='Runtime.exceptionThrown')errors.push(d.params.exceptionDetails)});
const send=(method,params={})=>new Promise((r,j)=>{const n=++id,t=setTimeout(()=>j(Error(method+' timeout')),30000);pending.set(n,d=>{clearTimeout(t);d.error?j(Error(JSON.stringify(d.error))):r(d.result)});ws.send(JSON.stringify({id:n,method,params}))});
const run=async expression=>{const r=await send('Runtime.evaluate',{expression,awaitPromise:true,returnByValue:true});if(r.exceptionDetails)throw Error(JSON.stringify(r.exceptionDetails));return r.result.value};const check=(label,v)=>{checks.push({label,passed:!!v});if(!v)throw Error(label)};const shot=async name=>{const s=await send('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});await writeFile(resolve(out,name+'.png'),Buffer.from(s.data,'base64'))};
await send('Page.enable');await send('Runtime.enable');await send('Page.navigate',{url:'http://127.0.0.1:4174/'});await pause(3500);await run("document.fonts.ready.then(()=>true)");
for(const[name,width,height]of[['desktop',1440,1000],['mobile',390,844]]){
 await send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:name==='mobile'});await pause(200);
 for(const id of['start','about','services','communities','contact']){
  await run(`openPanel('${id}')`);await pause(200);await run('document.fonts.ready.then(()=>true)');
  const state=await run(`(()=>{const c=document.querySelector('#site-content'),e=document.querySelector('#${id} h2'),bar=document.querySelector('.panel-brandbar'),b=e.getBoundingClientRect();return{font:getComputedStyle(e).fontFamily,textTop:b.top,barBottom:bar.getBoundingClientRect().bottom,overflow:c.scrollWidth-c.clientWidth,dialog:document.querySelector('#site-dialog').open}})()`);
  console.log(name,id,state);check(name+' '+id+' styled and contained',state.dialog&&state.font.includes('Outfit')&&state.overflow<=1&&state.textTop>=state.barBottom);await shot(name+'-'+id);
 }
 await run("document.querySelector('#site-dialog').close();openDialog('booking-dialog')");await pause(200);check(name+' booking uses shared typography',await run("getComputedStyle(document.querySelector('#booking-title')).fontFamily.includes('Outfit')"));await shot(name+'-booking');await run("document.querySelector('#booking-dialog').close()");
}
check('no JavaScript errors',errors.length===0);await writeFile(resolve(out,'checks.json'),JSON.stringify({checks,errors},null,2));console.log(JSON.stringify({passed:checks.length,out}));
}finally{ws?.close();browser.kill()}
