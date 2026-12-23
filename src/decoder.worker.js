/* Runs inside an inline Blob worker. Vendor and videos are supplied by the page. */
const wait=ms=>new Promise(r=>setTimeout(r,ms));
let started=false;
self.onmessage=async({data})=>{
 if(started)return;started=true;
 const {url,clip,vendor,small}=data;
 const encoders=[];let decoder;
 try{
  importScripts(vendor);
  if(typeof VideoDecoder==='undefined')throw Error('WebCodecs unavailable');
  const code=`onmessage=async({data:d})=>{try{const c=new OffscreenCanvas(d.width,d.height);const g=c.getContext('2d');g.drawImage(d.bitmap,0,0,d.width,d.height);d.bitmap.close();const blob=await c.convertToBlob({type:'image/jpeg',quality:.88});postMessage({index:d.index,blob});}catch(e){postMessage({error:String(e),index:d.index});}}`;
  const encoderURL=URL.createObjectURL(new Blob([code],{type:'application/javascript'}));
  let busy=0,issued=0,outputCount=0,total=0;
  for(let i=0;i<3;i++){const w=new Worker(encoderURL);w.onmessage=({data:d})=>{busy--;if(d.error)postMessage({type:'error',clip,error:d.error});else postMessage({type:'frame',clip,index:d.index,blob:d.blob});};encoders.push(w);}
  const file=MP4Box.createFile();
  let resolveReady,rejectReady;const ready=new Promise((r,j)=>{resolveReady=r;rejectReady=j});
  let samples=[];
  file.onError=e=>rejectReady(Error(String(e)));
  file.onReady=info=>{
   try{
    const track=info.videoTracks[0];if(!track)throw Error('No video track');
    const entry=file.getTrackById(track.id).mdia.minf.stbl.stsd.entries[0];
    const stream=new DataStream(undefined,0,DataStream.BIG_ENDIAN);entry.avcC.write(stream);
    decoder=new VideoDecoder({output:frame=>{
     const index=outputCount++;busy++;
     createImageBitmap(frame).then(bitmap=>{frame.close();const worker=encoders[issued++%3];worker.postMessage({bitmap,index,width:small?1280:1600,height:small?720:900},[bitmap]);}).catch(e=>{frame.close();busy--;postMessage({type:'error',clip,error:String(e)});});
    },error:e=>rejectReady(e)});
    decoder.configure({codec:track.codec,codedWidth:track.video.width,codedHeight:track.video.height,description:stream.buffer.slice(8)});
    total=track.nb_samples;postMessage({type:'meta',clip,total});
    file.setExtractionOptions(track.id,null,{nbSamples:100000});
    file.onSamples=(_id,_user,chunk)=>{samples.push(...chunk);if(samples.length>=total)resolveReady(track);};file.start();
   }catch(e){rejectReady(e);}
  };
  const response=await fetch(url);if(!response.ok)throw Error('Video fetch failed');
  const buffer=await response.arrayBuffer();buffer.fileStart=0;file.appendBuffer(buffer);file.flush();
  const track=await ready;
  for(const sample of samples){while(busy>=16||decoder.decodeQueueSize>=6)await wait(2);decoder.decode(new EncodedVideoChunk({type:sample.is_sync?'key':'delta',timestamp:Math.round(sample.cts/track.timescale*1e6),duration:Math.round(sample.duration/track.timescale*1e6),data:sample.data}));}
  await decoder.flush();while(busy>0)await wait(5);postMessage({type:'done',clip,total:outputCount});
 }catch(e){postMessage({type:'error',clip,error:String(e)});}
 finally{try{decoder?.close()}catch{}for(const worker of encoders)worker.terminate();self.close();}
};
