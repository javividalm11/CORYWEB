import http from 'node:http';
import {readFile,stat} from 'node:fs/promises';
import {resolve,dirname,extname,sep} from 'node:path';
import {fileURLToPath} from 'node:url';
import {onRequestGet as guideGet,onRequestPost as guidePost} from '../functions/api/guide.js';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..','dist');
const port=Number(process.env.PORT||4174);
const mime={'.html':'text/html; charset=utf-8','.webp':'image/webp','.xml':'application/xml','.txt':'text/plain; charset=utf-8','.mp4':'video/mp4','.js':'text/javascript'};
http.createServer(async(req,res)=>{
 const path=new URL(req.url,'http://localhost').pathname;
 if(path==='/api/guide'){
  if(!['GET','POST'].includes(req.method)){res.writeHead(405);return res.end();}
  try{
   const chunks=[];let size=0;
   if(req.method==='POST')for await(const chunk of req){size+=chunk.length;if(size>20000){res.writeHead(413);return res.end();}chunks.push(chunk);}
   const headers=new Headers();for(const[k,v]of Object.entries(req.headers))if(v)headers.set(k,Array.isArray(v)?v.join(','):v);
   headers.set('CF-Connecting-IP',req.socket.remoteAddress||'localhost');
   const request=new Request(`http://127.0.0.1:${port}/api/guide`,{method:req.method,headers,...(req.method==='POST'?{body:Buffer.concat(chunks)}:{})});
   const response=await(req.method==='GET'?guideGet:guidePost)({request,env:process.env});
   res.writeHead(response.status,Object.fromEntries(response.headers));return res.end(await response.text());
  }catch{res.writeHead(503,{'Content-Type':'application/json'});return res.end(JSON.stringify({error:'Guide temporarily unavailable'}));}
 }
 if(path==='/api/leads'){res.writeHead(200,{'Content-Type':'application/json','Cache-Control':'no-store'});return res.end(JSON.stringify({enabled:false}));}
 if(req.method!=='GET'&&req.method!=='HEAD'){res.writeHead(405);return res.end();}
 try{
  const file=resolve(root,'.'+decodeURIComponent(path==='/'?'/index.html':path));
  if(file!==root&&!file.startsWith(root+sep))throw Error('outside root');
  if(!(await stat(file)).isFile())throw Error('missing');
  res.writeHead(200,{'Content-Type':mime[extname(file)]||'application/octet-stream','Cache-Control':'no-cache','X-Content-Type-Options':'nosniff'});
  res.end(req.method==='HEAD'?undefined:await readFile(file));
 }catch{res.writeHead(404,{'Content-Type':'text/plain'});res.end('Not found');}
}).listen(port,'127.0.0.1',()=>console.log(`Cory website preview: http://127.0.0.1:${port}`));
