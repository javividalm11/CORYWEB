import {readFile,writeFile} from 'node:fs/promises';
const root=new URL('../',import.meta.url),base='https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/';
const assets={hero:'hf_20261119_114206_b326116b-1b08-4b0a-95c7-e0b20c6986ee.png',room:'hf_20261119_114205_7235737c-137f-49d3-b967-ff0d65b5c4d3.png',photos:'hf_20261119_114207_afc537ef-59b8-44f3-bea8-6e64ae6af08f.png',video:'hf_20261119_131845_acb065cd-9dea-4e18-8f20-1d2634228a92.mp4'};
const uris={};
await Promise.all(Object.entries(assets).map(async([name,file])=>{const ext=name==='video'?'mp4':'webp',path=new URL(`assets/skyline/${name}.${ext}`,root);let bytes;try{bytes=await readFile(path)}catch{const url=name==='video'?base+file:'https://images.higgs.ai/?default=1&output=webp&url='+encodeURIComponent(base+file)+'&w='+(name==='photos'?1400:2048)+'&q=85';const res=await fetch(url);if(!res.ok)throw Error(name+' '+res.status);bytes=Buffer.from(await res.arrayBuffer());await writeFile(path,bytes)}uris[name]=`data:${name==='video'?'video/mp4':'image/webp'};base64,${bytes.toString('base64')}`;console.log(name,bytes.length)}));
let html=await readFile(new URL('src/skyline-original.html',root),'utf8');
// Reserve space below the mobile cards for the continuation control.
html=html.replace('y:H-16*s-(2-row)*ch','y:H-70*s-(2-row)*ch');
// The parent owns scrolling. Scrolling a second sticky document inside the
// sticky iframe causes competing composited scroll surfaces in Chromium.
html=html.replace('function render(now){','function render(now){if(window.__skylinePaused){last=now;requestAnimationFrame(render);return;}');
html=html.replace('const pT=travel>0?clamp(-st.getBoundingClientRect().top/travel):0;','const pT=clamp(window.__skylineProgress||0);');
const stableStyles=`
/* A single viewport inside the parent scroll container. */
html,body{height:100%;overflow:hidden}
#story{height:100svh!important}
.stage{position:relative;isolation:isolate;contain:paint}
.nav{position:absolute;isolation:isolate}
.pill{-webkit-backdrop-filter:none;backdrop-filter:none;background:rgba(164,156,216,.8)}
/* Let the browser rasterize only visible content instead of reserving giant
   textures for the room's offscreen extensions and every animated card. */
.layer,.head,.script,.copy,.card{will-change:auto}
`;
html=html.replace('</style>',()=>stableStyles+'\n</style>');
html=html.replace(/<title>.*?<\/title>/,'<title>Close With Cory | Central Florida</title>');
for(const[name,key]of[['HERO','hero'],['ROOM','room'],['PHOTOS','photos'],['VID','video']])html=html.replace(new RegExp('const '+name+'=.*?;'),()=>`const ${name}=${JSON.stringify(uris[key])};`);
html=html.replace('>VERANE<','>CORY PRADO<').replace('>About Us<','>Meet Cory<').replace('>Property List<','>Find a home<').replace('>Contact Us<','>Contact<').replace('>Sign up<','>Book a call<');
html=html.replaceAll('SKYLINE','FLORIDA').replaceAll('Invest in','Make your move').replace('Shape Your<br>Future.','Close With<br>Cory.').replace('aria-label="Invest in Skyline"','aria-label="Make your move in Florida"');
html=html.replace(/<p class="para">[\s\S]*?<\/p>/,'<p class="para"><span>Real estate is personal. Your next move should be, too.</span><span>Buying, selling or relocating in Central Florida?</span><span>Meet Cory Prado, your Coldwell Banker Realty REALTOR.</span><span>Local guidance. A clear plan. Someone on your side.</span></p>');
const labels=[['Find a home','Start with your wish list','Explore homes','search'],['Sell with clarity','A plan built around you','Talk to Cory','services'],['Central Florida','Orlando and beyond','Explore areas','communities'],['Meet Cory Prado','Personally connected','Get to know Cory','about']];
let i=0;html=html.replace(/<article class="card"[\s\S]*?<\/article>/g,()=>{const[note,sub,cta,action]=labels[i];return `<article class="card" data-i="${i++}" data-action="${action}" role="button" tabindex="0" aria-label="${cta}"><div class="ph"></div><div class="row"><div><h3>${note}</h3><small>${sub}</small></div></div><div class="spec">${cta} &rarr;</div></article>`});
html=html.replace(/c\.querySelector\('\.spec'\)\.innerHTML=`[\s\S]*?`;/,'');
html=html.replace('</style>',`\nhtml{scrollbar-width:none}html::-webkit-scrollbar{display:none}body{overflow-x:hidden}.card{cursor:pointer}.card:focus-visible,a:focus-visible{outline:3px solid #fff;outline-offset:5px}.logo{letter-spacing:.04em}.lang{display:none!important}.intro-note{position:fixed;bottom:12px;left:20px;font:10px/1.5 Poppins,sans-serif;color:#ffffffb8;z-index:22;pointer-events:none}.continue-journey{position:fixed;right:92px;bottom:18px;z-index:23;border:1px solid #ffffff80;border-radius:30px;padding:12px 20px;background:#172749d9;color:white;font:12px Poppins,sans-serif;cursor:pointer}.skip-intro{position:fixed;left:16px;top:-80px;z-index:30;padding:12px;background:#fff;color:#18264d}.skip-intro:focus{top:16px}@media(max-width:600px){.intro-note{font-size:8px;bottom:7px;left:12px;max-width:52%}.continue-journey{right:78px;bottom:12px;font-size:10px;padding:10px 13px}.logo{font-size:15px!important}}\n</style>`);
html=html.replace('<body>','<body><a class="skip-intro" href="#" data-intro-next>Skip to Cory\'s website</a><button class="continue-journey" data-intro-next>Explore with Cory &darr;</button>');
const bridge=await readFile(new URL('src/skyline-bridge.js',root),'utf8');html=html.replace('</body>',()=>`<script>${bridge}</script></body>`);
await writeFile(new URL('src/skyline.html',root),html);
console.log('Adapted skyline intro saved.');
