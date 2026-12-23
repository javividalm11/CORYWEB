import {spawn} from 'node:child_process';
import {mkdir,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
const wait=ms=>new Promise(r=>setTimeout(r,ms)),out=resolve('previews/skyline');await mkdir(out,{recursive:true});
const proc=spawn('C:/Program Files/Google/Chrome/Application/chrome.exe',['--headless','--disable-gpu','--no-first-run','--remote-debugging-port=9276','--user-data-dir='+resolve('.qa/skyline-profile')],{windowsHide:true,stdio:'ignore'});
let ws;const errors=[],checks=[];
try{
 let tab;for(let n=0;n<70;n++){try{tab=(await(await fetch('http://127.0.0.1:9276/json')).json()).find(t=>t.type==='page');if(tab)break}catch{}await wait(200)}
 ws=new WebSocket(tab.webSocketDebuggerUrl);await new Promise(r=>ws.addEventListener('open',r,{once:true}));let id=0;const pending=new Map();ws.addEventListener('message',e=>{const d=JSON.parse(e.data);if(d.id){pending.get(d.id)?.(d);pending.delete(d.id)}if(d.method==='Runtime.exceptionThrown')errors.push(d.params.exceptionDetails)});
 const send=(method,params={})=>new Promise((r,j)=>{const n=++id;const timeout=setTimeout(()=>j(Error(method+' timeout')),30000);pending.set(n,d=>{clearTimeout(timeout);d.error?j(Error(JSON.stringify(d.error))):r(d.result)});ws.send(JSON.stringify({id:n,method,params}))});
 const run=async expression=>{const r=await send('Runtime.evaluate',{expression,awaitPromise:true,returnByValue:true});if(r.exceptionDetails)throw Error(JSON.stringify(r.exceptionDetails));return r.result.value};
 const check=(name,value)=>{checks.push({name,passed:!!value});if(!value)throw Error(name)};
 const shot=async name=>{const s=await send('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});await writeFile(resolve(out,name+'.png'),Buffer.from(s.data,'base64'))};
 await send('Page.enable');await send('Runtime.enable');
 for(const [name,width,height,url]of[['desktop',1440,900,'http://127.0.0.1:4174/'],['mobile',390,844,pathToFileURL(resolve('index.html')).href]]){
  await send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:name==='mobile'});await send('Page.navigate',{url});await wait(7200);
  for(let n=0;n<60;n++){if(await run(`(()=>{const d=document.querySelector('#skyline-frame')?.contentDocument;return d?.querySelector('#heroImg')?.naturalWidth>0&&d.querySelector('#heroVid').readyState>=2})()`))break;await wait(300)}
  check(name+' intro before journey',await run(`document.body.classList.contains('in-skyline')&&document.querySelector('#ui').inert`));
  check(name+' local imagery loaded',await run(`(()=>{const d=document.querySelector('#skyline-frame').contentDocument;return d.querySelector('#heroImg').naturalWidth>0&&d.querySelector('#roomCv').width===2048&&d.querySelector('#heroVid').readyState>=2})()`));
  check(name+' Cory branding without fictional prices',await run(`(()=>{const d=document.querySelector('#skyline-frame').contentDocument;return d.querySelector('.logo').textContent==='CORY PRADO'&&d.querySelector('#word').textContent==='FLORIDA'&&!d.querySelector('.price')})()`));
  await shot(name+'-opening');
  await run(`document.querySelector('#skyline-frame').contentWindow.dispatchEvent(new WheelEvent('wheel',{deltaY:200,cancelable:true}))`);await wait(300);check(name+' mouse or trackpad scroll reaches parent',await run('scrollY>=190'));await run('scrollTo(0,0)');
  await run(`document.querySelector('#skyline-frame').contentDocument.querySelector('.signup').click()`);await wait(200);check(name+' call booking opens',await run(`document.querySelector('#booking-dialog').open`));await run(`document.querySelector('#booking-dialog').close()`);
  await run(`scrollTo(0,rideOffset()-innerHeight)`);await wait(1700);await shot(name+'-services');
  await run(`window.__modalStartY=scrollY;document.querySelector('#skyline-frame').contentDocument.querySelector('.card[data-action="about"]').click()`);await wait(300);check(name+' service card opens Cory information',await run(`document.querySelector('#site-dialog').open`));
  check(name+' background animation pauses',await run(`document.querySelector('#skyline-frame').contentWindow.__skylinePaused&&document.querySelector('#skyline-frame').contentDocument.querySelector('#heroVid').paused`));
  check(name+' modal has opaque independent paint surface',await run(`(()=>{const p=document.querySelector('#site-dialog'),c=document.querySelector('#site-content');return getComputedStyle(p).backgroundColor==='rgb(248, 247, 244)'&&getComputedStyle(c).backgroundColor==='rgb(248, 247, 244)'&&getComputedStyle(c).contain.includes('paint')&&getComputedStyle(p,'::backdrop').backdropFilter==='none'})()`));
  await run(`window.__panelStart=document.querySelector('#site-content').scrollTop`);await send('Input.dispatchMouseEvent',{type:'mouseWheel',x:Math.round(width*.65),y:Math.round(height*.6),deltaX:0,deltaY:550});await wait(500);
  check(name+' wheel scrolls panel rather than page',await run(`document.querySelector('#site-content').scrollTop>window.__panelStart&&Math.abs(scrollY-window.__modalStartY)<2`));await shot(name+'-panel-scroll');
  await run(`document.querySelector('#site-content').scrollTop=1e7`);await send('Input.dispatchMouseEvent',{type:'mouseWheel',x:Math.round(width*.65),y:Math.round(height*.6),deltaX:0,deltaY:1000});await wait(300);
  check(name+' scroll cannot chain at panel end',await run(`Math.abs(scrollY-window.__modalStartY)<2`));
  await run(`document.querySelector('#skyline-frame').contentWindow.dispatchEvent(new WheelEvent('wheel',{deltaY:500,cancelable:true}))`);await wait(150);check(name+' iframe scroll bridge blocked during modal',await run(`Math.abs(scrollY-window.__modalStartY)<2`));
  await send('Input.dispatchKeyEvent',{type:'keyDown',key:'Escape',code:'Escape',windowsVirtualKeyCode:27});await send('Input.dispatchKeyEvent',{type:'keyUp',key:'Escape',code:'Escape',windowsVirtualKeyCode:27});await wait(300);
  check(name+' close preserves position and resumes background',await run(`!document.querySelector('#site-dialog').open&&!document.querySelector('#skyline-frame').contentWindow.__skylinePaused&&Math.abs(scrollY-window.__modalStartY)<2`));
  check(name+' scroll linked to intro',await run(`document.querySelector('#skyline-frame').contentWindow.scrollY>innerHeight`));
  await run(`document.querySelector('#skyline-frame').contentDocument.querySelector('[data-intro-next]').click()`);await wait(1900);
  check(name+' continue reveals original journey',await run(`!document.body.classList.contains('in-skyline')&&!document.querySelector('#ui').inert&&Math.abs(window.__ride.time)<.01`));await shot(name+'-journey');
  await run(`window.__ride.seek(4.02)`);for(let n=0;n<80;n++){await wait(250);if(await run(`window.__ride.level==='08'&&Math.abs(window.__ride.time-4.02)<.01`))break}check(name+' existing chapters retain scroll positions',await run(`window.__ride.level==='08'&&Math.abs(window.__ride.time-4.02)<.01`));await shot(name+'-existing-search');
  await run(`scrollTo(0,0)`);await wait(400);check(name+' scrolling back restores intro',await run(`document.body.classList.contains('in-skyline')`));
 }
 check('no JavaScript errors',errors.length===0);await writeFile(resolve(out,'checks.json'),JSON.stringify({checks,errors},null,2));console.log(JSON.stringify({passed:checks.length,out}));
}finally{ws?.close();proc.kill()}
