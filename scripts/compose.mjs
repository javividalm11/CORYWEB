import{readFile,writeFile}from'node:fs/promises';import{resolve,dirname}from'node:path';import{fileURLToPath}from'node:url';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..'),read=p=>readFile(resolve(root,p),'utf8');
export async function compose(){
 const siteCSS=await read('src/site.css');
 const content=await read('src/site-content.html');
 const dialogs=await read('src/site-dialogs.html');
 let interactions=await read('src/site-interactions.js');
 interactions+='\n'+await read('src/panorama-tour.js');
 let shell=await read('src/ride.html');shell=shell.replace('__SITE_CONTENT__',()=>content).replace('__EXISTING_DIALOGS__',()=>dialogs);
 shell='<section id="skyline-intro" aria-label="Welcome to Close With Cory"><iframe id="skyline-frame" title="Close With Cory: Central Florida introduction" scrolling="no"></iframe></section>'+shell;
 const workerCode=JSON.stringify(await read('src/decoder.worker.js'));
 let engine=await read('src/ride.js');engine=engine.replace('__SITE_INTERACTIONS__',()=>interactions).replace('__CLIP_URLS__',()=>JSON.stringify(Array.from({length:5},(_,i)=>`assets/ride/flight-${i}.mp4`))).replace('__VENDOR_URL__',()=>JSON.stringify('assets/ride/mp4box.min.js')).replace('__WORKER_CODE__',()=>workerCode);
 const integrations=JSON.parse(await read('src/integrations.json'));
 let chapters=await read('src/chapters.js');chapters=chapters.replace('__INTEGRATIONS__',()=>JSON.stringify(integrations));engine=engine.replace('__CHAPTER_ENGINE__',()=>chapters);
 const head=await read('src/head.html');
 const schema=await read('src/schema.html');
 const plain=s=>s.replace(/<[^>]+>/g,'').replaceAll('&amp;','&').replace(/\s+/g,' ').trim();
 const mainEntity=[...content.matchAll(/<details><summary>(.*?)<\/summary><p>(.*?)<\/p><\/details>/gs)].map(m=>({'@type':'Question',name:plain(m[1]),acceptedAnswer:{'@type':'Answer',text:plain(m[2])}}));
 const faqSchema=mainEntity.length?`<script type="application/ld+json">${JSON.stringify({'@context':'https://schema.org','@type':'FAQPage',mainEntity}).replaceAll('<','\\u003c')}</script>`:'';
 const skyline=await read('src/skyline.html');
 const intro=(await read('src/intro.js')).replace('__SKYLINE_HTML__',()=>JSON.stringify(skyline).replaceAll('<','\\u003c'));
 const skylineFonts=[...(await read('src/skyline-original.html')).matchAll(/@font-face\{[^}]+\}/g)].map(m=>m[0]).join('\n');
 const html=`${head}<style>${siteCSS}\n${await read('src/ride.css')}\n${await read('src/chapters.css')}\n${await read('src/intro.css')}\n${await read('src/depth-tour.css')}\n${skylineFonts}\n${await read('src/luxury.css')}\n${await read('src/contact-skyline.css')}</style>${schema}${faqSchema}</head><body class="no-js in-skyline">${shell}<script>${engine.replace('__INTRO_ENGINE__',()=>intro)}</script></body></html>`;
 await writeFile(resolve(root,'index.source.html'),html);return html;
}
