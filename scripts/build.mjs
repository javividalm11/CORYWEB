import {readFile,writeFile,mkdir,copyFile,readdir} from 'node:fs/promises';
import {compose} from './compose.mjs';
import {resolve,dirname,join} from 'node:path';
import {fileURLToPath} from 'node:url';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
await import('./prepare-skyline.mjs');
const source=await compose();
const types={webp:'image/webp',png:'image/png',jpg:'image/jpeg',woff2:'font/woff2'};
let html=source;
const names=[...new Set([...source.matchAll(/(?:src="|url\(')(assets\/[^'"]+)/g)].map(m=>m[1]))];
for(const asset of names){const bytes=await readFile(join(root,asset));const type=types[asset.split('.').pop()];if(!type)throw Error(`Unknown asset ${asset}`);const uri=`data:${type};base64,${bytes.toString('base64')}`;html=html.replaceAll(`src="${asset}"`,`src="${uri}"`).replaceAll(`url('${asset}')`,`url('${uri}')`);}
const vendor=await readFile(join(root,'assets','ride','mp4box.min.js'));
html=html.replace(JSON.stringify('assets/ride/mp4box.min.js'),JSON.stringify('data:application/javascript;base64,'+vendor.toString('base64')));
await mkdir(join(root,'dist','assets'),{recursive:true});
await writeFile(join(root,'dist','index.html'),html);
await mkdir(join(root,'dist','assets','ride'),{recursive:true});
let portable=html;
for(let i=0;i<5;i++){const name=`assets/ride/flight-${i}.mp4`;const bytes=await readFile(join(root,name));await copyFile(join(root,name),join(root,'dist',name));portable=portable.replace(JSON.stringify(name),JSON.stringify('data:video/mp4;base64,'+bytes.toString('base64')));}
await writeFile(join(root,'index.html'),portable);
await copyFile(join(root,'assets','florida-hero.webp'),join(root,'dist','assets','florida-hero.webp'));
for(const name of ['robots.txt','sitemap.xml','_headers','_routes.json'])await copyFile(join(root,name),join(root,'dist',name));
console.log(`Portable index.html: ${(Buffer.byteLength(portable)/1024/1024).toFixed(2)} MB, including all five videos. Hosting HTML: ${(Buffer.byteLength(html)/1024/1024).toFixed(2)} MB plus local MP4 files in dist/. ${names.length} embedded image/font assets.`);
