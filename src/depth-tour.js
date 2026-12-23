/* A shallow, illustrative depth scene from one photograph; no property geometry claimed. */
(()=>{
 const root=document.getElementById('panorama'),image=root.querySelector('img'),cv=root.querySelector('canvas'),dialog=document.getElementById('tour-dialog'),readout=root.querySelector('[data-view-status]');
 let gl,program,texture,buffer,count,loaded=false,raf=0,drag=null,lastDraw=performance.now();
 let yaw=0,pitch=0,zoom=1,targetYaw=0,targetPitch=0,targetZoom=1;
 const limit=(n,a,b)=>Math.max(a,Math.min(b,n));
 function init(){
  if(loaded||!image.complete||!image.naturalWidth)return;loaded=true;
  try{
   gl=cv.getContext('webgl',{alpha:false,antialias:true,preserveDrawingBuffer:false});if(!gl)throw Error('No WebGL');
   const shader=(type,source)=>{const s=gl.createShader(type);gl.shaderSource(s,source);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s};
   program=gl.createProgram();gl.attachShader(program,shader(gl.VERTEX_SHADER,`attribute vec3 aPosition;attribute vec2 aUV;varying vec2 vUV;uniform vec3 uCamera;uniform float uAspect;void main(){vec3 p=aPosition;p.x*=uAspect;float cy=cos(uCamera.x),sy=sin(uCamera.x),cx=cos(uCamera.y),sx=sin(uCamera.y);p=vec3(cy*p.x+sy*p.z,p.y,-sy*p.x+cy*p.z);p=vec3(p.x,cx*p.y-sx*p.z,sx*p.y+cx*p.z);float perspective=2.8/(2.8-p.z);gl_Position=vec4(p.x/uAspect*perspective*uCamera.z,p.y*perspective*uCamera.z,0.,1.);vUV=aUV;}`));
   gl.attachShader(program,shader(gl.FRAGMENT_SHADER,`precision mediump float;varying vec2 vUV;uniform sampler2D uImage;uniform vec2 uCrop;void main(){vec2 uv=.5+(vUV-.5)*uCrop;gl_FragColor=texture2D(uImage,clamp(uv,0.,1.));}`));gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error('Depth shader link');gl.useProgram(program);
   const vertices=[],cols=80,rows=56;
   const vertex=(x,y)=>{const u=x/cols,v=y/rows;const near=Math.pow(1-v,3)*.52+Math.exp(-Math.pow((u-.82)*4,2)-Math.pow((v-.32)*3,2))*.19;vertices.push((u*2-1)*1.18,(v*2-1)*1.18,near,u,v)};
   for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){vertex(x,y);vertex(x+1,y);vertex(x,y+1);vertex(x+1,y);vertex(x+1,y+1);vertex(x,y+1)}count=vertices.length/5;
   buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(vertices),gl.STATIC_DRAW);for(const[name,size,offset]of[['aPosition',3,0],['aUV',2,12]]){const a=gl.getAttribLocation(program,name);gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,size,gl.FLOAT,false,20,offset)}
   texture=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,texture);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,image);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);root.dataset.renderer='webgl';
  }catch{gl=null;root.dataset.renderer='css'}
  request();
 }
 function request(){if(!raf&&dialog.open&&!root.hidden){lastDraw=performance.now();raf=requestAnimationFrame(draw)}}
 function draw(now){
  raf=0;if(!dialog.open||root.hidden)return;
  const smooth=matchMedia('(prefers-reduced-motion: reduce)').matches?1:1-Math.exp(-Math.max(16,now-lastDraw)/90);yaw+=(targetYaw-yaw)*smooth;pitch+=(targetPitch-pitch)*smooth;zoom+=(targetZoom-zoom)*smooth;
  if(gl){const dpr=Math.min(devicePixelRatio||1,1.75),w=Math.round(root.clientWidth*dpr),h=Math.round(root.clientHeight*dpr);if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h;gl.viewport(0,0,w,h)}const aspect=w/h,photo=image.naturalWidth/image.naturalHeight;gl.uniform1f(gl.getUniformLocation(program,'uAspect'),aspect);gl.uniform3f(gl.getUniformLocation(program,'uCamera'),yaw,pitch,zoom);gl.uniform2f(gl.getUniformLocation(program,'uCrop'),Math.min(1,aspect/photo),Math.min(1,photo/aspect));gl.clearColor(.06,.09,.16,1);gl.clear(gl.COLOR_BUFFER_BIT);gl.drawArrays(gl.TRIANGLES,0,count)}
  else image.style.transform=`perspective(900px) scale(${1.2*zoom}) rotateX(${-pitch*50}deg) rotateY(${yaw*50}deg) translate(${-yaw*65}px,${pitch*55}px)`;
  readout.textContent=`${Math.round(zoom*100)}% · ${Math.round(yaw*180/Math.PI)}°`;
  root.dataset.yaw=yaw.toFixed(3);root.dataset.zoom=zoom.toFixed(3);
  if(Math.abs(targetYaw-yaw)+Math.abs(targetPitch-pitch)+Math.abs(targetZoom-zoom)>.0004)request();
 }
 function move(x,y){targetYaw=limit(x,-.23,.23);targetPitch=limit(y,-.12,.12);request()}
 root.addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;drag={x:e.clientX,y:e.clientY,yaw:targetYaw,pitch:targetPitch};root.setPointerCapture(e.pointerId);root.classList.add('dragging')});
 root.addEventListener('pointermove',e=>{if(drag)move(drag.yaw+(e.clientX-drag.x)/root.clientWidth*.65,drag.pitch+(e.clientY-drag.y)/root.clientHeight*.32)});
 for(const type of['pointerup','pointercancel','lostpointercapture'])root.addEventListener(type,()=>{drag=null;root.classList.remove('dragging')});
 function magnify(delta){targetZoom=limit(targetZoom+delta,1,1.55);request()}
 root.addEventListener('wheel',e=>{e.preventDefault();magnify(-e.deltaY*.00065)},{passive:false});
 root.addEventListener('keydown',e=>{const actions={ArrowLeft:()=>move(targetYaw-.045,targetPitch),ArrowRight:()=>move(targetYaw+.045,targetPitch),ArrowUp:()=>move(targetYaw,targetPitch-.035),ArrowDown:()=>move(targetYaw,targetPitch+.035),'+':()=>magnify(.1),'=':()=>magnify(.1),'-':()=>magnify(-.1),'0':reset};if(actions[e.key]){e.preventDefault();actions[e.key]()}});
 function reset(){targetYaw=targetPitch=0;targetZoom=1;request()}
 root.querySelectorAll('[data-depth]').forEach(b=>b.addEventListener('click',()=>{const a=b.dataset.depth;if(a==='left')move(targetYaw-.08,targetPitch);if(a==='right')move(targetYaw+.08,targetPitch);if(a==='in')magnify(.12);if(a==='out')magnify(-.12);if(a==='reset')reset();if(a==='full'){if(document.fullscreenElement)document.exitFullscreen?.();else root.requestFullscreen?.().catch(()=>{})}}));
 new ResizeObserver(()=>request()).observe(root);new MutationObserver(()=>{if(dialog.open){init();request()}}).observe(dialog,{attributes:true,attributeFilter:['open']});image.addEventListener('load',init);cv.addEventListener('webglcontextlost',e=>{e.preventDefault();gl=null;root.dataset.renderer='css';request()});
 window.__depthTour={reset,get state(){return{yaw,pitch,zoom,renderer:root.dataset.renderer,vertices:count||0}}};
})();
