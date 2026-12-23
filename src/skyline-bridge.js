(()=>{
 const emit=data=>parent.postMessage({source:'cory-skyline',...data},'*');
 const links=[...document.querySelectorAll('.pill a')];
 const actions=['top','about','search','contact'];
 function action(name){emit({action:name})}
 links.forEach((a,i)=>a.addEventListener('click',e=>{e.preventDefault();action(actions[i])}));
 document.querySelector('.logo').addEventListener('click',e=>{e.preventDefault();emit({action:'top'})});
 document.querySelector('.signup').addEventListener('click',e=>{e.preventDefault();action('booking')});
 document.querySelectorAll('[data-intro-next]').forEach(b=>b.addEventListener('click',e=>{e.preventDefault();action('next')}));
 const preview=document.querySelector('#thumb');preview.setAttribute('role','button');preview.tabIndex=0;preview.setAttribute('aria-label','Explore the interior preview');preview.style.cursor='pointer';preview.addEventListener('click',()=>action('tour'));preview.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();action('tour')}});
 document.querySelectorAll('.card').forEach(c=>{c.addEventListener('click',()=>action(c.dataset.action));c.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();action(c.dataset.action)}})});
 let playing=null;
 addEventListener('message',e=>{if(e.source!==parent||e.data?.source!=='cory-page')return;if(e.data.type==='progress'){window.__skylineProgress=Math.max(0,Math.min(1,e.data.progress));window.__skylinePaused=!!e.data.paused||!e.data.active;const active=e.data.active&&!e.data.paused&&!matchMedia('(prefers-reduced-motion: reduce)').matches;if(active!==playing){playing=active;if(active)document.querySelector('#heroVid').play().catch(()=>{});else document.querySelector('#heroVid').pause()}}});
 addEventListener('keydown',e=>{if(e.target.closest('a,button,[role="button"],input,textarea,select')||e.ctrlKey||e.metaKey||e.altKey)return;const delta={ArrowDown:60,ArrowUp:-60,PageDown:innerHeight*.85,PageUp:-innerHeight*.85,' ':innerHeight*.85};if(e.key in delta){e.preventDefault();emit({type:'scroll',delta:delta[e.key]*(e.key===' '&&e.shiftKey?-1:1)})}});
 addEventListener('wheel',e=>{if(e.ctrlKey)return;e.preventDefault();emit({type:'scroll',delta:e.deltaY*(e.deltaMode===1?18:e.deltaMode===2?innerHeight:1)})},{passive:false});
 let lastY=null;addEventListener('touchstart',e=>{lastY=e.touches[0]?.clientY},{passive:true});addEventListener('touchmove',e=>{const y=e.touches[0]?.clientY;if(lastY==null||y==null)return;e.preventDefault();emit({type:'scroll',delta:lastY-y});lastY=y},{passive:false});addEventListener('touchend',()=>lastY=null);
 emit({type:'ready'});
})();
