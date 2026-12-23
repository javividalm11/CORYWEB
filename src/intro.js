const introFrame=document.getElementById('skyline-frame'),introSection=document.getElementById('skyline-intro');
function rideOffset(){return introSection?.offsetHeight||0}
function rideRange(){return Math.max(1,document.documentElement.scrollHeight-innerHeight-rideOffset())}
let introReady=false;
function syncIntro(){
 const distance=rideOffset(),active=scrollY<distance-1;
 document.body.classList.toggle('in-skyline',active);
 $('#ui').inert=active;
 if(introReady)introFrame.contentWindow.postMessage({source:'cory-page',type:'progress',progress:clamp(scrollY/Math.max(1,distance-innerHeight)),active,paused:!!document.querySelector('dialog[open]')},'*');
}
addEventListener('message',e=>{
 if(e.source!==introFrame.contentWindow||e.data?.source!=='cory-skyline')return;
 const m=e.data;
 if(m.type==='ready'){introReady=true;syncIntro();return}
 if(m.type==='scroll'){if(!document.querySelector('dialog[open]')&&Number.isFinite(m.delta))scrollBy({top:clamp(m.delta,-innerHeight*2,innerHeight*2),behavior:'instant'});return}
 if(m.action==='next'){scrollTo({top:rideOffset(),behavior:reduced.matches?'instant':'smooth'});return}
 if(m.action==='top'){scrollTo({top:0,behavior:reduced.matches?'instant':'smooth'});return}
 if(['about','services','communities','contact','search','booking','tour'].includes(m.action))chapterAction(m.action);
});
addEventListener('scroll',syncIntro,{passive:true});addEventListener('resize',syncIntro);
syncIntro();
introFrame.srcdoc=__SKYLINE_HTML__;
