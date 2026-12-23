/* The camera remains the reference journey; each crisp stop now serves Cory's clients. */
const INTEGRATIONS=__INTEGRATIONS__;
const journeyCurve=[[0,0],[.75,1.2],[1.4,2.3],[2.1,2.44],[2.75,3.7],[3.6,4.29],[4.25,5.75],[5.25,6.44],[5.9,7.5],[6.9,7.99],[7.55,8.7],[8.55,8.99],[9.1,9.3],[10,10]];
function curveMap(value,inverse=false){const from=inverse?1:0,to=inverse?0:1;for(let i=1;i<journeyCurve.length;i++){const a=journeyCurve[i-1],b=journeyCurve[i];if(value<=b[from]){const f=clamp((value-a[from])/(b[from]-a[from]));return a[to]+(b[to]-a[to])*f}}return 10;}
const chapters=[
 {level:'00',nav:'Welcome',time:0,title:'Your next chapter',action:'search'},
 {level:'01',nav:'Meet Cory',time:2.37,kicker:'Meet Cory Prado',title:'Your move.\nPersonally guided.',description:'Meet Cory Prado, your Central Florida REALTOR® with Coldwell Banker Realty. Start with a conversation about what matters to you.',points:['Buyers, sellers, renters and investors','Orlando and surrounding Central Florida communities'],primary:'Get to know Cory',action:'about',secondary:'Explore the areas',secondAction:'communities'},
 {level:'02',nav:'Find a home',time:4.02,kicker:'Property search',title:'Find your place.\nStart right here.',description:'Explore homes through Cory’s Coldwell Banker property search, then share the ones that feel right for you.',points:['Browse by location, ZIP or MLS on the brokerage site','Ask Cory to confirm details, availability and showings'],primary:'Search available homes',action:'search',secondary:'Share your wish list',secondAction:'wishlist'},
 {level:'03',nav:'Buy & sell',time:6.08,kicker:'Buying, selling and relocating',title:'A clear plan.\nYour priorities first.',description:'Buying, selling or moving to Central Florida? Start with your priorities and map out the next steps with Cory.',points:['Personal guidance for buyers and sellers','Local perspective for a move to Central Florida'],primary:'Explore Cory’s services',action:'services',secondary:'Discuss your move',secondAction:'contact'},
 {level:'04',nav:'Virtual tours',time:7.76,kicker:'Explore before you visit',title:'Step inside.\nPicture your life.',description:'Explore an illustrative interior. Ask Cory about available virtual tours and personal showings for a specific listing.',points:['Interactive interior preview','A direct way to request a property showing'],primary:'Explore the interior',action:'tour',secondary:'Request a showing',secondAction:'showing'},
 {level:'05',nav:'Ask a question',time:8.86,kicker:'A little guidance, right here',title:'Questions?\nStart right here.',description:'Use the website assistant for general information about Cory’s services and areas, or connect with Cory for a personal answer.',points:['Help with buying, selling and getting started','Property-specific questions go directly to Cory'],primary:'Ask the website assistant',action:'guide',secondary:'Contact Cory directly',secondAction:'contact'},
 {level:'06',nav:'Let’s talk',time:9.85,title:'Let’s plan your next move',action:'booking'}
];
let activeChapter=-1;
function chapterAt(t){return t<1.7?0:t<3.05?1:t<4.85?2:t<6.75?3:t<8.25?4:t<9.25?5:6;}
function crispScene(t){return t>=2.3&&t<2.45?1:t>=3.7&&t<4.3?2:t>=5.75&&t<6.45?3:t>=7.5&&t<8?4:t>=8.7&&t<9.1?5:-1;}
function goToChapter(index,instant=false){index=clamp(index,0,chapters.length-1);const raw=curveMap(chapters[index].time,true);scrollTo({top:rideOffset()+raw/10*rideRange()*.96,behavior:instant||reduced.matches?'instant':'smooth'});}
function chapterAction(action){
 if(['about','services','communities','contact'].includes(action))return openPanel(action);
 if(action==='guide'){$$('dialog[open]').forEach(d=>d.close());return setGuide(true)}
 if(action==='wishlist')return contactWith('Buying a home','Hi Cory, here is what I’m looking for:\n\nPreferred area:\nBudget range:\nTimeline:\nMust-haves:\n');
 if(action==='showing')return contactWith('Buying a home','Hi Cory, I would like to arrange a showing or ask about a virtual tour.\n\nProperty address or listing link:\nMy questions:\n');
 const ids={search:'search-dialog',booking:'booking-dialog',tour:'tour-dialog'};if(ids[action])openDialog(ids[action]);
}
function renderChapter(t,direction=1){
 const index=chapterAt(t),c=chapters[index];
 if(index!==activeChapter){activeChapter=index;$('#chapter-card').hidden=index===0||index===6;$('#ui').classList.toggle('has-chapter',index>0&&index<6);$('#level-announcement').textContent=`Journey level ${c.level}: ${c.nav}`;
  roll($('#cNum'),c.level,false,direction);$('#cWord').textContent='LEVEL';$('#cSm').textContent='EXPLORE WITH CORY';
  $$('#level-nav button').forEach((b,i)=>{b.setAttribute('aria-current',i===index?'step':'false');b.classList.toggle('current',i===index)});
  $('#previous-level').disabled=index===0;$('#next-level').disabled=index===6;
  if(index>0&&index<6){$('#chapter-kicker').textContent=c.kicker;$('#chapter-title').textContent=c.title;$('#chapter-description').textContent=c.description;$('#chapter-points').replaceChildren(...c.points.map(text=>{const li=document.createElement('li');li.textContent=text;return li}));$('#chapter-primary').textContent=c.primary;$('#chapter-secondary').textContent=c.secondary;$('#chapter-primary').dataset.action=c.action;$('#chapter-secondary').dataset.action=c.secondAction;$('#chapter-photo').hidden=index!==1;}
 }
 const percent=clamp(t/10)*100;$('#level-progress').style.width=percent+'%';window.__ride.chapter=index;window.__ride.level=c.level;window.__ride.crispScene=crispScene(t);
}
function safeHttps(value){try{const u=new URL(value);return u.protocol==='https:'?u.href:''}catch{return''}}
function addEmbed(container,url,title){const frame=document.createElement('iframe');frame.src=url;frame.title=title;frame.loading='lazy';frame.referrerPolicy='strict-origin-when-cross-origin';frame.allow='fullscreen; xr-spatial-tracking';frame.allowFullscreen=true;frame.setAttribute('sandbox','allow-scripts allow-same-origin allow-forms allow-popups');container.replaceChildren(frame);container.hidden=false;}
function initChapters(){
 const nav=$('#level-nav');chapters.forEach((c,i)=>{const b=document.createElement('button');b.type='button';b.setAttribute('aria-label',`Go to journey level ${c.level}: ${c.nav}`);b.dataset.chapter=i;const number=document.createElement('span');number.className='stop-number';number.textContent=c.level;const name=document.createElement('span');name.className='stop-name';name.textContent=c.nav;b.append(number,name);b.addEventListener('click',()=>goToChapter(i));nav.append(b)});
 $('#previous-level').addEventListener('click',()=>goToChapter(activeChapter-1));$('#next-level').addEventListener('click',()=>goToChapter(activeChapter+1));
 for(const b of[$('#chapter-primary'),$('#chapter-secondary')])b.addEventListener('click',()=>chapterAction(b.dataset.action));
 $$('[data-open-guide]').forEach(b=>b.addEventListener('click',()=>chapterAction('guide')));
 const idx=safeHttps(INTEGRATIONS.idxEmbedUrl),tour=safeHttps(INTEGRATIONS.tourEmbedUrl),calendar=safeHttps(INTEGRATIONS.calendarUrl);
 if(idx){const content=$('#search-dialog .dialog-content'),embed=document.createElement('div');embed.className='live-embed';embed.hidden=true;content.append(embed);const button=document.createElement('button');button.className='btn dark';button.textContent='Search properties here';button.addEventListener('click',()=>addEmbed(embed,idx,'Cory’s authorized property search'));content.insertBefore(button,content.querySelector('.btn'));}
 if(tour){const p=$('#tour-dialog .dialog-content'),embed=document.createElement('div');embed.className='live-embed';p.insertBefore(embed,$('#panorama'));$('#panorama').hidden=true;$('#tour-dialog small').textContent='Interactive tour supplied by the listing team. Confirm current property details and availability with Cory.';$('#tour-title').textContent='Explore the property in 3D.';const load=document.createElement('button');load.className='btn dark';load.textContent='Load the 3D tour';load.addEventListener('click',()=>{addEmbed(embed,tour,'Authorized 3D property tour');load.hidden=true});p.insertBefore(load,embed);chapters[4].description='Explore an interactive property tour from your own device, then ask Cory your questions or arrange a showing.';chapters[4].primary='Open the 3D property tour';chapters[4].points=['Interactive property walkthrough','Request a personal showing with Cory'];}
 if(calendar){const p=$('#booking-dialog .dialog-content'),link=document.createElement('a');link.href=calendar;link.target='_blank';link.rel='noopener';link.className='btn dark';link.textContent='Open Cory’s live appointment calendar';p.insertBefore(link,$('#booking-form'));}
 window.__ride.goToChapter=index=>goToChapter(index,true);window.__ride.getChapter=()=>({...chapters[activeChapter],index:activeChapter});kick();
}
