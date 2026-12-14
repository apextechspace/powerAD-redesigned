const data=[
 {id:2,name:'Wuse roadside billboard',city:'Abuja',format:'Static',image:'static',lat:9.06351,lng:7.47208,area:'Herbert Macaulay Way',setting:'Roadside',orientation:'Landscape'},
 {id:5,name:'Utako digital screen',city:'Abuja',format:'Digital',image:'digital',lat:9.07093,lng:7.44608,area:'Ngozi Okonjo-Iweala',setting:'Transit hub',orientation:'Landscape'},
 {id:9,name:'Jabi street display',city:'Abuja',format:'Street furniture',image:'street',lat:9.06466,lng:7.42813,area:'Obafemi Awolowo Way',setting:'Pedestrian area',orientation:'Portrait'},
 {id:10,name:'Maitama LED',city:'Abuja',format:'Digital',image:'hero',lat:9.0847,lng:7.49159,area:'Ibrahim Babangida Boulevard',setting:'Roadside',orientation:'Landscape'},
 {id:11,name:'Central avenue billboard',city:'Abuja',format:'Static',image:'static',lat:9.05874,lng:7.50315,area:'Independence Avenue',setting:'Roadside',orientation:'Landscape'},
 {id:12,name:'Garki digital display',city:'Abuja',format:'Digital',image:'digital',lat:9.03878,lng:7.48512,area:'Olusegun Obasanjo Way',setting:'Commercial district',orientation:'Landscape'},
 {id:13,name:'Wuye expressway board',city:'Abuja',format:'Static',image:'static',lat:9.05735,lng:7.45383,area:'Nnamdi Azikiwe Expressway',setting:'Highway',orientation:'Landscape'},
 {id:1,name:'Victoria Island LED',city:'Lagos',format:'Digital',image:'hero',lat:6.4394,lng:3.42911,area:'Ozumba Mbadiwe Avenue',setting:'Roadside',orientation:'Landscape'},
 {id:3,name:'Ikoyi street display',city:'Lagos',format:'Street furniture',image:'street',lat:6.46338,lng:3.42441,area:'Osborne Road',setting:'Pedestrian area',orientation:'Portrait'},
 {id:4,name:'Ring Road billboard',city:'Ibadan',format:'Static',image:'static',lat:7.36211,lng:3.86636,area:'Ring Road',setting:'Roadside',orientation:'Landscape'},
 {id:6,name:'Iwo Road street display',city:'Ibadan',format:'Street furniture',image:'street',lat:7.40359,lng:3.94286,area:'Iwo Road',setting:'Pedestrian area',orientation:'Portrait'},
 {id:7,name:'Lagos Island billboard',city:'Lagos',format:'Static',image:'static',lat:6.44562,lng:3.40694,area:'Ring Road',setting:'Highway',orientation:'Landscape'},
 {id:8,name:'Retail district screen',city:'Lagos',format:'Digital',image:'digital',lat:6.45622,lng:3.46251,area:'3rd Avenue',setting:'Indoor public space',orientation:'Landscape'}
];
const city=document.querySelector('#city'),format=document.querySelector('#format'),listing=document.querySelector('#listing'),pins=document.querySelector('#pins'),dialog=document.querySelector('#detail'),compareDialog=document.querySelector('#compare-dialog'),search=document.querySelector('#market-search'),sort=document.querySelector('#market-sort');
let initial=[];try{initial=JSON.parse(localStorage.getItem('powerad-demo-shortlist-v1')||'[]');if(!Array.isArray(initial))initial=[]}catch{}
const shortlist=new Set(initial.filter(id=>data.some(x=>x.id===id)));
let shortlistOnly=false,selectedId=null,filtered=[];

const getListing=id=>data.find(d=>d.id===id);
function saveList(){try{localStorage.setItem('powerad-demo-shortlist-v1',JSON.stringify([...shortlist]))}catch{}}
function refreshShortlist(){
 document.querySelector('#short-count').textContent=shortlist.size;document.querySelector('#compare-count').textContent=shortlist.size;
 document.querySelector('#shortlist-toggle').setAttribute('aria-pressed',String(shortlistOnly));document.querySelector('#shortlist-toggle').classList.toggle('active',shortlistOnly);
 document.querySelector('#shortlist-title').textContent=shortlist.size?shortlist.size+' shortlisted':'Build your campaign';
 document.querySelector('#shortlist-description').textContent=shortlist.size>=2?'Ready to compare your placements.':'Save at least two placements to compare.';
 document.querySelector('#compare-btn').disabled=shortlist.size<2;
}
function scrollBehavior(){return paused||motionPref.matches?'instant':'smooth'}
function toggleShort(id){
 const adding=!shortlist.has(id), before=shortlist.size, focus=document.activeElement;
 if(adding)shortlist.add(id);else shortlist.delete(id);
 saveList();
 if(shortlistOnly&&!adding){
   render();
   if(!focus.isConnected&&!dialog.open)(listing.querySelector('[data-save]')||document.querySelector('#empty-reset')).focus({preventScroll:true});
 }else refreshShortlist();
 document.querySelectorAll('[data-save="'+id+'"]').forEach(button=>{
   if(button.dataset.modal){button.textContent=adding?'Remove from shortlist':'Add to shortlist';return}
   button.classList.toggle('active',adding);
   button.setAttribute('aria-pressed',String(adding));
   button.setAttribute('aria-label',(adding?'Remove from':'Add to')+' shortlist');
   button.textContent=adding?'♥':'♡';
   if(adding&& !paused&&!motionPref.matches)button.animate([{transform:'scale(.86)'},{transform:'scale(1.16)'},{transform:'scale(1)'}],{duration:270,easing:'ease-out'});
 });
 pins.querySelector('[data-pin="'+id+'"]')?.classList.toggle('saved',adding);
 const message=getListing(id).name+(adding?' saved. ':' removed. ')+shortlist.size+' shortlisted.'+(before===1&&adding?' Compare is ready.':'');
 document.getElementById('saved-message').textContent=message;
 if(!paused&&!motionPref.matches){
   document.querySelector('#short-count').animate([{transform:'scale(1.3)'},{transform:'scale(1)'}],260);
   if(before===1&&adding)document.querySelector('#compare-btn').animate([{boxShadow:'0 0 0 0 #f6863399'},{boxShadow:'0 0 0 10px #f6863300'}],520);
 }
}
function updateSelection(id,scroll=false,mode='focus'){
 const moved=selectedId!==id;
 selectedId=id;
 atlas.select(id,filtered,mode);
 listing.querySelectorAll('[data-listing]').forEach(el=>el.classList.toggle('selected',Number(el.dataset.listing)===id));
 pins.querySelectorAll('[data-pin]').forEach(el=>{const active=Number(el.dataset.pin)===id;el.classList.toggle('active',active);el.setAttribute('aria-pressed',String(active))});
 const x=getListing(id);const preview=document.querySelector('#map-preview');
 if(!x||!filtered.some(d=>d.id===id)){preview.innerHTML='<div class="map-empty">No matching sample placements.</div>';return;}
 preview.innerHTML='<img src="assets/'+x.image+'.webp" alt=""><div><span class="map-preview-label">'+x.format+' · Sample</span><strong>'+x.name+'</strong><small>'+x.city+' · '+x.area+'</small><button type="button" data-detail="'+x.id+'">View placement</button></div><button class="map-save '+(shortlist.has(x.id)?'active':'')+'" data-save="'+x.id+'" aria-label="'+(shortlist.has(x.id)?'Remove from':'Add to')+' shortlist" aria-pressed="'+shortlist.has(x.id)+'">'+(shortlist.has(x.id)?'♥':'♡')+'</button>';
 if(moved&&document.body.classList.contains('motion-ready')&&!document.body.classList.contains('motion-paused')){
   preview.animate([{opacity:.6,transform:'translateY(6px)'},{opacity:1,transform:'none'}],200);

 }
 if(scroll){const card=listing.querySelector('[data-listing="'+id+'"]');if(card){const r=card.getBoundingClientRect(),p=listing.getBoundingClientRect();if(r.top<p.top||r.bottom>p.bottom)listing.scrollTo({top:listing.scrollTop+r.top-p.top-12,behavior:scrollBehavior()})}}
}
function render(){
 const query=search.value.trim().toLowerCase();
 filtered=data.filter(x=>(!shortlistOnly||shortlist.has(x.id))&&(city.value==='All cities'||city.value===x.city)&&(format.value==='All formats'||format.value===x.format)&&(!query||[x.name,x.city,x.format,x.area,x.setting].join(' ').toLowerCase().includes(query)));
 if(sort.value==='name')filtered.sort((a,b)=>a.name.localeCompare(b.name));if(sort.value==='city')filtered.sort((a,b)=>a.city.localeCompare(b.city)||a.name.localeCompare(b.name));
 document.querySelector('#result-count').textContent=filtered.length+' sample placement'+(filtered.length===1?'':'s');
 document.querySelector('#result-context').textContent=shortlistOnly?'Showing your saved placements':'Discover illustrative media';
 refreshShortlist();

 document.querySelectorAll('[data-city]').forEach(btn=>{const active=btn.dataset.city===city.value;btn.classList.toggle('active',active);btn.setAttribute('aria-pressed',String(active))});
 listing.innerHTML=filtered.length?filtered.map(x=>'<article class="market-listing" data-listing="'+x.id+'"><button class="listing-select" data-select="'+x.id+'" aria-label="Select '+x.name+' on map"><div class="listing-photo"><img loading="lazy" decoding="async" src="assets/'+x.image+'.webp" alt=""><span class="format-chip">'+x.format+'</span></div><div class="listing-info"><span class="location-line">'+x.city+' · '+x.area+'</span><h3>'+x.name+'</h3><span class="listing-meta">'+x.setting+' • '+x.orientation+'</span></div></button><div class="listing-bottom"><small>Sample placement</small><button class="detail-link" data-detail="'+x.id+'">View details</button><button class="save '+(shortlist.has(x.id)?'active':'')+'" data-save="'+x.id+'" aria-pressed="'+shortlist.has(x.id)+'" aria-label="'+(shortlist.has(x.id)?'Remove from':'Add to')+' shortlist">'+(shortlist.has(x.id)?'♥':'♡')+'</button></div></article>').join(''):'<div class="empty market-empty"><strong>No matching placements</strong><p>Try another location, format or search term.'+(shortlistOnly?' Save placements to build your shortlist.':'')+'</p><button class="button dark" id="empty-reset">Show all placements</button></div>';
 if(!filtered.some(x=>x.id===selectedId))selectedId=filtered[0]?.id??null;
 const currentCard=listing.querySelector('[data-listing="'+selectedId+'"]');
 listing.scrollTop=currentCard?currentCard.getBoundingClientRect().top-listing.getBoundingClientRect().top+listing.scrollTop-12:0;
 updateSelection(selectedId,false,'fit');
}
function show(id){const x=getListing(id);if(!x)return;updateSelection(id);document.querySelector('#detail-content').innerHTML='<div class="detail-cover"><img src="assets/'+x.image+'.webp" alt="Illustrative '+x.format+' placement"><span class="preview-pill">Illustrative inventory</span></div><span class="eyebrow">'+x.city+' / '+x.format+'</span><h3>'+x.name+'</h3><p>'+x.area+' · Example media placement</p><div class="detail-grid"><div><small>MEDIA FORMAT</small><strong>'+x.format+'</strong></div><div><small>ENVIRONMENT</small><strong>'+x.setting+'</strong></div><div><small>ORIENTATION</small><strong>'+x.orientation+'</strong></div><div><small>AVAILABILITY</small><strong>Sign in to check</strong></div></div><p class="detail-note">This is a concept listing. Location, inventory and commercial terms are not verified.</p><button class="button primary" data-save="'+x.id+'" data-modal="true">'+(shortlist.has(id)?'Remove from shortlist':'Add to shortlist')+'</button> <a class="button market-reset" href="auth.html?mode=login">Sign in</a>';if(!dialog.open)dialog.showModal()}
function compare(){const items=data.filter(x=>shortlist.has(x.id));if(items.length<2)return;const fields=[['City','city'],['Media format','format'],['Environment','setting'],['Orientation','orientation'],['Area','area']];document.querySelector('#compare-content').innerHTML='<span class="eyebrow">CAMPAIGN SHORTLIST / DEMO</span><h3>Compare your placements.</h3><p>Compare illustrative media formats and environments side by side.</p><div class="compare-scroll"><table class="compare-table"><thead><tr><th scope="col">Placement</th>'+items.map(x=>'<th scope="col"><img src="assets/'+x.image+'.webp" alt=""><strong>'+x.name+'</strong></th>').join('')+'</tr></thead><tbody>'+fields.map(([label,key])=>'<tr><th scope="row">'+label+'</th>'+items.map(x=>'<td>'+x[key]+'</td>').join('')+'</tr>').join('')+'<tr><th scope="row">Availability</th>'+items.map(()=>'<td>Not verified</td>').join('')+'</tr></tbody></table></div><p class="detail-note">Demo comparison only. No prices, availability or booking information is live.</p>';compareDialog.showModal()}
function resetAll(){search.value='';city.selectedIndex=0;format.selectedIndex=0;sort.selectedIndex=0;shortlistOnly=false;render()}
city.addEventListener('change',()=>{render()});format.addEventListener('change',render);search.addEventListener('input',render);sort.addEventListener('change',render);
document.querySelector('#reset').addEventListener('click',resetAll);
document.querySelector('#shortlist-toggle').addEventListener('click',()=>{shortlistOnly=!shortlistOnly;search.value='';city.selectedIndex=0;format.selectedIndex=0;render()});
document.querySelector('#compare-btn').addEventListener('click',compare);
document.querySelector('#close-detail').addEventListener('click',()=>dialog.close());document.querySelector('#close-compare').addEventListener('click',()=>compareDialog.close());
document.querySelectorAll('[data-city]').forEach(b=>b.addEventListener('click',()=>{city.value=b.dataset.city;render()}));
document.querySelectorAll('[data-format]').forEach(b=>b.addEventListener('click',()=>{shortlistOnly=false;search.value='';city.selectedIndex=0;format.value=b.dataset.format;render();document.querySelector('#discover').scrollIntoView({behavior:scrollBehavior()})}));
document.querySelectorAll('[data-view]').forEach(b=>b.addEventListener('click',()=>{document.querySelector('.market-body').dataset.viewMode=b.dataset.view;atlas.stop();document.querySelectorAll('[data-view]').forEach(el=>{el.classList.toggle('active',el===b);el.setAttribute('aria-pressed',String(el===b))})}));
document.addEventListener('click',e=>{const pin=e.target.closest('[data-pin]'),select=e.target.closest('[data-select]'),item=e.target.closest('[data-detail]'),save=e.target.closest('[data-save]');if(pin)updateSelection(Number(pin.dataset.pin),true);if(select){
  updateSelection(Number(select.dataset.select));
  if(innerWidth<=760 && document.querySelector('.market-body').dataset.viewMode==='split')document.querySelector('#market-map').scrollIntoView({block:'center',behavior:scrollBehavior()});
 }if(item)show(Number(item.dataset.detail));if(save){const id=Number(save.dataset.save);toggleShort(id);}if(e.target.id==='empty-reset')resetAll()});
const atlas=createAtlas({choose:id=>updateSelection(id,true,'tour'),saved:id=>shortlist.has(id),city:()=>city.value});
const steps=[{title:'Discover locations',items:[['Wuse roadside billboard','Abuja · Static','static','Explore'],['Victoria Island LED','Lagos · Digital','hero','Explore']]},{title:'Build your shortlist',items:[['Victoria Island LED','Selected placement','hero','Shortlisted'],['Ring Road billboard','Compare placements','static','Review']]},{title:'Coordinate your booking',items:[['Campaign requirements','Artwork and placement details','digital','Prepare'],['Owner coordination','Confirm availability and terms','street','Review']]},{title:'Your campaign overview',items:[['Campaign workspace','Media bookings and status','hero','Track'],['Campaign documents','Artwork and booking records','digital','Manage']]}];
function step(i){document.querySelectorAll('[data-step]').forEach((b,n)=>b.setAttribute('aria-selected',String(i===n)));const s=steps[i];document.querySelector('#step-content').classList.add('step-enter');document.querySelector('#step-content').innerHTML='<h3>'+s.title+'</h3>'+s.items.map(x=>'<div class="mock-item"><img src="assets/'+x[2]+'.webp" alt=""><div><strong>'+x[0]+'</strong><small>'+x[1]+'</small></div><span class="mock-badge">'+x[3]+'</span></div>').join('')+'<div class="mock-progress"><i style="width:'+((i+1)*25)+'%"></i></div>'}
document.querySelectorAll('[data-step]').forEach(b=>b.addEventListener('click',()=>step(Number(b.dataset.step))));const menu=document.querySelector('#menu'),nav=document.querySelector('#navlinks');menu.addEventListener('click',()=>{const open=nav.classList.toggle('open');menu.setAttribute('aria-expanded',String(open))});nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{nav.classList.remove('open');menu.setAttribute('aria-expanded','false')}));render();step(0);if('IntersectionObserver'in window){document.body.classList.add('js');const ob=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('visible');ob.unobserve(e.target)}}),{threshold:.08});document.querySelectorAll('.reveal').forEach(x=>ob.observe(x))}

// Motion runs only when allowed by the visitor's device preferences.
const motionPref=window.matchMedia('(prefers-reduced-motion: reduce)');
const motionToggle=document.querySelector('#motion-toggle');
const heroScene=document.querySelector('.hero-scene');
const heroVisual=document.querySelector('.hero-visual');
let paused=false,frame=0;
function parallax(){frame=0;if(paused||motionPref.matches)return;const r=heroVisual.getBoundingClientRect();if(r.bottom>0&&r.top<innerHeight){const y=Math.max(-14,Math.min(14,(innerHeight*.5-r.top-r.height*.5)*.032));heroScene.style.setProperty('--parallax-y',y.toFixed(1)+'px')}}
function queueParallax(){if(!frame&&!paused&&!motionPref.matches)frame=requestAnimationFrame(parallax)}
function syncMotion(){if(paused||motionPref.matches)atlas.stop(true);if(frame){cancelAnimationFrame(frame);frame=0}document.body.classList.toggle('motion-ready',!motionPref.matches);document.body.classList.toggle('motion-paused',paused);motionToggle.setAttribute('aria-pressed',String(paused));document.querySelector('#motion-label').textContent=paused?'Resume motion':'Pause motion';if(paused||motionPref.matches){heroScene.style.removeProperty('--parallax-y');document.querySelectorAll('.reveal').forEach(el=>el.classList.add('visible'))}else queueParallax()}
motionToggle.addEventListener('click',()=>{paused=!paused;syncMotion()});motionPref.addEventListener('change',syncMotion);window.addEventListener('scroll',queueParallax,{passive:true});window.addEventListener('resize',queueParallax,{passive:true});syncMotion();

// Scroll choreography: native scrolling, a sticky visual stage, three linked media formats.
// No scroll hijacking or external animation dependency; desktop only, with a static mobile fallback.
const storyTrack=document.querySelector('#story-track');
const storySticky=storyTrack.querySelector('.story-sticky');
const storyMedia=window.matchMedia('(min-width: 761px) and (prefers-reduced-motion: no-preference)');
const sceneData=[
 {heading:'Static<br>billboards.',desc:'Make your brand part of the landscape with high-impact placements along busy roads and key routes.',tag:'LARGE FORMAT',caption:'Own the roadside.',format:'Static',cta:'Explore static media'},
 {heading:'Digital<br>displays.',desc:'Bring your campaign to life on dynamic screens in commercial districts, transport hubs and busy public spaces.',tag:'DYNAMIC MEDIA',caption:'Make the city move.',format:'Digital',cta:'Explore digital media'},
 {heading:'Street<br>furniture.',desc:'Connect with people at street level, in the spaces they encounter throughout their everyday journeys.',tag:'URBAN MEDIA',caption:'Meet people where they are.',format:'Street furniture',cta:'Explore street media'}
];
let storyIndex=0,storyFrame=0;
const storyTabs=[...document.querySelectorAll('.story-tab')];
const storyImages=[...document.querySelectorAll('.story-image')];
function updateStory(index){
 if(index===storyIndex)return;storyIndex=index;const item=sceneData[index];
 storyImages.forEach((el,i)=>{el.classList.toggle('is-active',i===index);el.setAttribute('aria-hidden',String(i!==index))});
 storyTabs.forEach((el,i)=>{el.classList.toggle('is-active',i===index);el.setAttribute('aria-pressed',String(i===index))});
 document.querySelector('#story-number').textContent=String(index+1).padStart(2,'0');
 document.querySelector('#story-heading').innerHTML=item.heading;
 document.querySelector('#story-description').textContent=item.desc;
 document.querySelector('#story-format-tag').textContent=item.tag;
 document.querySelector('#story-image-caption').textContent=item.caption;
 const explore=document.querySelector('#story-explore');explore.dataset.format=item.format;explore.textContent=item.cta;
 for(const el of document.querySelectorAll('.story-copy,.story-caption')){el.classList.remove('story-enter');void el.offsetWidth;el.classList.add('story-enter')}
}
function storyProgress(){
 storyFrame=0;
 if(!storyMedia.matches||!document.body.classList.contains('story-ready'))return;
 const r=storyTrack.getBoundingClientRect(),stickyTop=parseFloat(getComputedStyle(storySticky).top)||0;
 const distance=Math.max(1,r.height-storySticky.offsetHeight);
 const progress=Math.max(0,Math.min(1,(stickyTop-r.top)/distance));
 document.querySelector('#story-progress-fill').style.width=(progress*100).toFixed(2)+'%';
 updateStory(Math.min(2,Math.floor(progress*3)));
}
function queueStory(){if(storyMedia.matches&&!storyFrame)storyFrame=requestAnimationFrame(storyProgress)}
function configureStory(){document.body.classList.toggle('story-ready',storyMedia.matches);if(storyMedia.matches)queueStory()}
storyTabs.forEach((tab,index)=>tab.addEventListener('click',()=>{
 const rect=storyTrack.getBoundingClientRect(),top=parseFloat(getComputedStyle(storySticky).top)||0;
 const distance=Math.max(1,rect.height-storySticky.offsetHeight);
 const target=window.scrollY+rect.top-top+distance*((index+.5)/3);
 window.scrollTo({top:target,behavior:scrollBehavior()});
}));
window.addEventListener('scroll',queueStory,{passive:true});window.addEventListener('resize',queueStory,{passive:true});storyMedia.addEventListener('change',configureStory);configureStory();

document.querySelectorAll('[data-jump-step]').forEach(link=>link.addEventListener('click',()=>step(Number(link.dataset.jumpStep))));

/* Play the closing background letters once as the section enters the viewport.
   When JS is unavailable, or motion is paused/reduced, the typography stays static. */
const closingCta=document.querySelector('.final-cta');
if(closingCta&&'IntersectionObserver' in window&&!motionPref.matches){
  closingCta.classList.add('kinetic-ready');
  const closingObserver=new IntersectionObserver(entries=>{
    for(const e of entries){
      if(e.isIntersecting&&e.intersectionRatio>=.3){
        closingCta.classList.remove('kinetic-ready');
        if(!paused&&!motionPref.matches)closingCta.classList.add('kinetic-impact');
        closingObserver.unobserve(closingCta);
      }
    }
  },{threshold:.3});
  closingObserver.observe(closingCta);
}

// Leave the last frame in place after the entrance, including on subsequent resumes.
function settleLetters(){
  closingCta.classList.remove('kinetic-impact','kinetic-ready');
}
closingCta.addEventListener('animationend',event=>{
 if(event.animationName==='cta-wall-ripple')settleLetters();
});
const choices=document.querySelector('.client-choices');
const stories=[...document.querySelectorAll('.client-quote')];
function selectClient(index){
 [...choices.children].forEach((item,i)=>item.setAttribute('aria-pressed',String(index===i)));
 stories.forEach((panel,i)=>panel.hidden=i!==index);
}
[...choices.children].forEach((item,i)=>item.addEventListener('click',()=>{
 if(item.getAttribute('aria-pressed')==='true')return;
 selectClient(i);
 if(!paused&&!motionPref.matches)stories[i].animate([{opacity:.45,transform:'translateY(5px)'},{opacity:1,transform:'none'}],220);
}));
selectClient(0);
choices.hidden=false;

// Draw the route once as visitors scroll past the expansion milestones.
const roadmap=document.querySelector('.roadmap-track');
let roadFrame=0,furthest=0;
function drawRoute(){
 roadFrame=0;
 const box=roadmap.getBoundingClientRect();
 if(box.top>innerHeight&&!motionPref.matches&&!paused)return;
 furthest=paused||motionPref.matches?1:Math.max(furthest,Math.min(1,(innerHeight*.94-box.top)/(innerHeight*.27+box.height*.46)));
 roadmap.style.setProperty('--draw',furthest);
 if(furthest===1){
   window.removeEventListener('scroll',queueRoute);
   window.removeEventListener('resize',queueRoute);
 }
}
function queueRoute(){if(!roadFrame)roadFrame=requestAnimationFrame(drawRoute)}
function syncExtras(){
 if(paused||motionPref.matches)settleLetters();
 queueRoute();
}
window.addEventListener('scroll',queueRoute,{passive:true});
window.addEventListener('resize',queueRoute);
motionToggle.addEventListener('click',syncExtras);
motionPref.addEventListener('change',syncExtras);
queueRoute();
