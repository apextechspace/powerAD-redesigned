// The basemap and street labels share a 4 × 4 tile Web Mercator extent.
function createAtlas({choose,saved,city}) {
 const $=id=>document.getElementById(id);
 const root=$('market-map'), view=$('street-view'), canvas=view.querySelector('canvas'), ctx=canvas.getContext('2d');
 const layer=$('pins'),picker=$('map-city'),tour=$('tour'),status=$('map-status');
 const icons={
  Static:'<rect x="3" y="4" width="18" height="12" rx="1.5"/><path d="M8 16v5m8-5v5M7 9l3 2 4-4 4 5"/>',
  Digital:'<rect x="2" y="4" width="20" height="14" rx="2"/><path d="M10 8v6l5-3z" fill="currentColor" stroke-width="1"/><path d="M9 21h6"/>',
  'Street furniture':'<rect x="6" y="2" width="12" height="17" rx="2"/><path d="M6 15h12M9 7h6m-6 3h4m-3 9v3m4-3v3"/>'
 };
 const preference=matchMedia('(prefers-reduced-motion: reduce)');
 const motion=()=>!preference.matches&&!document.body.classList.contains('motion-paused');
 const extent=16384,clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
 let w=0,h=0,geo,img,current,items=[],sites=[],chosen,cam,end,visible=false,frame=0,clock,minimum,maximum;
 function project({lat,lng}){
  return {x:((lng+180)/360*8192-geo.origin[0])*4096,
          y:((1-Math.asinh(Math.tan(lat*Math.PI/180))/Math.PI)*4096-geo.origin[1])*4096};
 }
 function constrain(c){
  const s=clamp(c.s,minimum,maximum),a=w/(2*s),b=h/(2*s);
  return {x:clamp(c.x,a,extent-a),y:clamp(c.y,b,extent-b),s};
 }
 function overview(){
  const xs=sites.map(d=>d.x),ys=sites.map(d=>d.y);
  if(!sites.length)return constrain({x:8192,y:8192,s:minimum*1.1});
  const x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys);
  const s=clamp(Math.min((w-(w<420?78:148))/(x1-x0||1),(h-(w<=405?310:273))/(y1-y0||1),.122),minimum,maximum);
  return constrain({x:(x0+x1)/2,y:(y0+y1)/2+(w<=405?6:25)/s,s});
 }
 function camera(target,animate=true,duration=620){
  cancelAnimationFrame(frame);
  end=constrain(target);
  if(!cam||!animate||!motion()||!visible){cam=end;draw();return}
  const from=cam,start=performance.now();
  function tick(time){
   const t=clamp((time-start)/duration,0,1),f=t*t*(3-2*t);
   cam=constrain({x:from.x+(end.x-from.x)*f,y:from.y+(end.y-from.y)*f,s:from.s*(end.s/from.s)**f});
   draw();
   if(t<1)frame=requestAnimationFrame(tick);
  }
  frame=requestAnimationFrame(tick);
 }
 function draw(){
  if(!visible||!cam||!w||!h)return;
  const {x,y,s}=cam,dx=w/2-x*s,dy=h/2-y*s;
  $('zoom-in').disabled=s>=maximum-.00001;
  $('zoom-out').disabled=s<=minimum+.00001;
  if(!img?.naturalWidth)return;
  ctx.drawImage(img,dx,dy,extent*s,extent*s);
  const blocks=[[0,0,w<405?w:254,65],[w-59,0,w,w<405?56:156],[0,h-155,Math.min(376,w),h]];
  if(w<=405)blocks.push([0,55,140,106]);
  for(const pin of sites){
   const px=pin.x*s+dx,py=pin.y*s+dy;
   pin.node.style.transform='translate3d('+px+'px,'+py+'px,0) translate(-50%,-100%)';
   const inside=px>=0&&px<=w&&py>0&&py<=h;
   pin.node.hidden=!inside;
   if(inside)blocks.push([px-23,py-44,px+23,py+5]);
  }
  const used=new Set();
  function text(str,a,b,font,color,angle=0){
   const u=a*s+dx,v=b*s+dy;
   if(u<0||u>w||v<0||v>h||used.has(str))return;
   ctx.font=font;
   const half=ctx.measureText(str).width/2;
   const rx=half*Math.abs(Math.cos(angle))+9,ry=half*Math.abs(Math.sin(angle))+10;
   if(u-rx<0||u+rx>w||v-ry<0||v+ry>h||blocks.some(([l,t,r,b])=>u+rx>l&&u-rx<r&&v+ry>t&&v-ry<b))return;
   blocks.push([u-rx,v-ry,u+rx,v+ry]);used.add(str);
   ctx.save();ctx.translate(u,v);ctx.rotate(angle);
   ctx.lineJoin='round';ctx.textAlign='center';ctx.textBaseline='middle';ctx.strokeStyle='rgba(255,255,255,.94)';ctx.lineWidth=3.5;
   ctx.strokeText(str,0,0);ctx.fillStyle=color;ctx.fillText(str,0,0);ctx.restore();
  }
  for(const [name,a,b,kind] of geo.places){
   if(kind==='city'){
    const font=w<405?'bold 16px Arial':'bold 21px Arial';
    for(const offset of [0,23,-23,40])text(name,a,b+offset/s,font,'#272646');
   }
  }
  for(const [name,a,b,kind] of geo.places){
   if(kind!=='city' && (kind!=='village'||s>.1))text(name.toUpperCase(),a,b,'bold 12px Arial','#596071');
  }
  for(const [name,a,b,angle,len] of geo.labels){
   if(len*s>name.length*4)text(name,a,b,'500 11.5px Arial','#606072',angle);
  }
 }
 function refreshSize(){
  w=view.clientWidth;h=view.clientHeight;
  if(!w||!h)return;
  const d=Math.min(devicePixelRatio||1,2);
  canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);ctx.setTransform(d,0,0,d,0,0);
  minimum=Math.max(w,h)/extent; maximum=Math.max(.245,minimum*2);
  if(geo)camera(overview(),false);
 }
 function requestMap(){
  if(!visible||!current||img)return;
  tour.disabled=true;
  const src=current;
  const photo=new Image();
  img=photo;
  photo.onload=()=>{
   if(img!==photo)return;
   status.hidden=true;tour.disabled=false;
   draw();layer.hidden=false;
   if(motion())canvas.animate([{opacity:.4},{opacity:1}],300);
  };
  photo.onerror=()=>{
   if(img!==photo)return;
   stop();img=null;
   status.innerHTML='Map unavailable. <button type="button">Retry</button>';
   status.querySelector('button').onclick=()=>{status.textContent='Loading streets…';requestMap()};
  };
  photo.src='assets/streets/'+src+'.webp';
 }
 function select(id,all,mode){
  if(mode!=='tour')stop();
  items=all;
  const next=items.find(p=>p.id===id)?.city || (city()!=='All cities'?city():current||'Abuja');
  const changed=next!==current;
  chosen=id;
  if(changed){
   current=next;geo=cityData[current];img=null;cam=null;layer.hidden=true;
   ctx.clearRect(0,0,w,h);status.hidden=false;status.textContent='Loading streets…';requestMap();
  }
  const cities=[...new Set(items.map(p=>p.city))];
  if(!cities.length)cities.push(current);
  picker.replaceChildren(...cities.map(n=>new Option(n,n,false,n===current)));
  picker.disabled=cities.length<2;
  const local=items.filter(p=>p.city===current);
  if(changed||mode==='fit'||!sites.length){
   layer.replaceChildren();
   sites=local.map((p,index)=>{
    const node=document.createElement('button');
    node.type='button';node.className='site-pin';node.dataset.pin=p.id;node.title=p.name;
    node.setAttribute('aria-label','Select '+p.name+' · '+p.format);node.classList.toggle('saved',saved(p.id));
    node.innerHTML='<span><svg viewBox="0 0 24 24" aria-hidden="true">'+icons[p.format]+'</svg></span>';
    node.style.setProperty('--delay',index*50+'ms');
    layer.append(node);
    return {...project(p),node,id:p.id};
   });
  }
  for(const site of sites){
   site.node.classList.toggle('active',site.id===id);site.node.setAttribute('aria-pressed',String(site.id===id));
  }
  tour.hidden=sites.length<2||!motion();
  if(!w||!h)return;
  const site=sites.find(p=>p.id===id);
  if(mode==='fit'||!site||changed){camera(overview(),!changed);return}
  const s=Math.max(overview().s*1.32,cam.s,.099);
  camera({x:site.x,y:site.y+31/s,s},true,mode==='tour'?1000:540);
 }
 function stop(finish=false){
  clearTimeout(clock);clock=null;
  tour.setAttribute('aria-pressed','false');tour.querySelector('span').textContent='Tour sites';
  tour.hidden=sites.length<2||!motion();
  if(finish&&end&&cam)camera(end,false);
 }
 tour.onclick=()=>{
  if(clock){stop();return}
  if(!motion()||sites.length<2||!img?.naturalWidth)return;
  const at=sites.findIndex(d=>d.id===chosen);
  let left=0;
  tour.setAttribute('aria-pressed','true');tour.querySelector('span').textContent='Stop tour';
  function advance(){
   if(left===sites.length||!motion()){stop();camera(overview());return}
   choose(sites[(at+left++)%sites.length].id);
   clock=setTimeout(advance,3550);
  }
  advance();
 };
 picker.onchange=()=>{stop();choose(items.find(d=>d.city===picker.value).id)};
 function zoom(f,u=w/2,v=h/2,animate=true){
  if(!cam)return;
  const base=animate?end:cam,s=clamp(base.s*f,minimum,maximum);
  camera({x:base.x+(u-w/2)*(1/base.s-1/s),y:base.y+(v-h/2)*(1/base.s-1/s),s},animate,320);
 }
 $('zoom-in').onclick=()=>{stop();zoom(1.42)};
 $('zoom-out').onclick=()=>{stop();zoom(1/1.42)};
 $('zoom-reset').onclick=()=>{stop();camera(overview())};
 view.onkeydown=e=>{
  if(e.target!==view||!cam)return;
  const arrows={ArrowLeft:[-1,0],ArrowUp:[0,-1],ArrowRight:[1,0],ArrowDown:[0,1]};
  if(!arrows[e.key]&&!['Home','+','=','-'].includes(e.key))return;
  e.preventDefault();stop();
  if(e.key==='Home')camera(overview());
  else if(arrows[e.key]){
   const [x,y]=arrows[e.key];
   camera({x:cam.x+x*78/cam.s,y:cam.y+y*78/cam.s,s:cam.s},true,180);
  }else zoom(e.key==='-'?1/1.42:1.42);
 };
 const pointers=new Map();
 function gesture(){
  const [a,b]=pointers.values();
  return b?{x:(a.x+b.x)/2,y:(a.y+b.y)/2,r:Math.hypot(a.x-b.x,a.y-b.y)||1}:{...a,r:1};
 }
 function point(e){const r=view.getBoundingClientRect();return {x:e.clientX-r.left,y:e.clientY-r.top}}
 view.onpointerdown=e=>{
  if(!cam||e.target.closest('button')||e.button!==0)return;
  stop();camera(cam,false);
  pointers.set(e.pointerId,point(e));view.setPointerCapture(e.pointerId);
 };
 view.onpointermove=e=>{
  if(!pointers.has(e.pointerId))return;
  const a=gesture();pointers.set(e.pointerId,point(e));const b=gesture();
  const s=clamp(cam.s*b.r/a.r,minimum,maximum);
  camera({x:cam.x+(a.x-w/2)/cam.s-(b.x-w/2)/s,y:cam.y+(a.y-h/2)/cam.s-(b.y-h/2)/s,s},false);
 };
 view.onlostpointercapture=view.onpointercancel=view.onpointerup=e=>pointers.delete(e.pointerId);
 view.ondblclick=e=>{if(!e.target.closest('button')){const p=point(e);zoom(1.6,p.x,p.y)}};
 new ResizeObserver(refreshSize).observe(view);
 const visibility=new IntersectionObserver(([entry])=>{
  visible=entry.isIntersecting;
  if(visible){requestMap();draw()}else stop(true);
 },{rootMargin:'180px'});
 visibility.observe(root);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop(true)});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&clock)stop()});
 new MutationObserver(()=>{if(!motion())stop(true);else tour.hidden=sites.length<2}).observe(document.body,{attributes:true,attributeFilter:['class']});
 refreshSize();
 return {select,stop};
}
