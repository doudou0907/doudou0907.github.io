
const orbit=document.querySelector('.orbit'),stage=orbit.parentElement;
const calm=matchMedia('(prefers-reduced-motion: reduce)');
const hoverable=matchMedia('(hover:hover) and (pointer:fine)');
function preview(trigger,box,url){
 let player,delay;
 trigger.addEventListener('pointerenter',()=>{
  if(!hoverable.matches||calm.matches)return;
  delay=setTimeout(()=>{
   player=document.createElement('video');
   player.muted=player.loop=player.playsInline=true;
   player.style.opacity=0;
   player.onplaying=()=>player.style.opacity=1;
   player.src='media/'+url+'.mp4';
   box.append(player);player.play().catch(()=>{});
  },220)
 });
 trigger.addEventListener('pointerleave',()=>{
  clearTimeout(delay);
  if(player){player.onplaying=null;player.pause();player.removeAttribute('src');player.load();player.remove();player=null}
 })
}
const clips=[
 [22,'疯虎 · 毛发还原',3],[37,'火焰山土地',5],['inmo-yf77-model','长征五号 · 发动机','inmo-long-march-5','inmo.html#long-march'],[60,'紫云山',0,'black-myth.html#images'],
 [45,'寅虎',6],[9,'洞窟佛龛',0,'black-myth.html#images'],['motion-compare','视频动捕','motion-compare','#motion'],[14,'沙门村',0,'black-myth.html#images'],
 ['clip-09','开场 CG',9],['inmo-arpop-public-1','ARPop','inmo-arpop','inmo.html#arpop'],[53,'赤尻马猴',8],[32,'山门',0,'black-myth.html#images'],
 ['inmo-hero-launch','长征五号 · 发射','inmo-long-march-5','inmo.html#rocket-video'],[35,'赤髯龙',4],['reframe/13-14','Blender 重运镜',0,'#blender'],[48,'林地氛围',7]
];
if (document.getElementById('link-game')) clips.push(['link-game-reel','万物皆可连接 · 游戏演示',0,'#link-game']);
const frames=clips.map(([pic,title,video,href])=>{
 const a=document.createElement('a'),clip='clip-0'+video;
 a.className='frame';a.href=href||'black-myth.html#'+clip;a.title=title;a.setAttribute('aria-label',title);
 const file=typeof pic==='number'?'black-myth/still-'+String(pic).padStart(2,'0'):pic.startsWith('clip')?'black-myth/'+pic:pic;
 a.innerHTML='<span class="tile"><img alt="" src="media/'+file+'.webp"></span>';
 orbit.append(a);
 if(video)preview(a,a.firstChild,typeof video==='number'?'black-myth/'+clip:video);
 return a;
});
let layout=[],height;
function arrange(){
 const w=stage.clientWidth,h=height=stage.clientHeight,phone=w<680;
 const x=Math.min(w*(phone?.395:.375),h*.81),y=Math.min(h*(phone?.335:.342),w*(phone?.72:.36));
 orbit.style.setProperty('--w',x*2+'px');orbit.style.setProperty('--h',y*2+'px');
 const list=frames.filter((a,i)=>{a.hidden=phone&&[3,5,7,11].includes(i);return !a.hidden});
 const points=[0];for(let i=1;i<=720;i++){let t=i*Math.PI/360;points.push(points[i-1]+Math.hypot(x*Math.cos(t),y*Math.sin(t))*Math.PI/360)}
 const size=points[720]/list.length;
 layout=list.map((a,i)=>{
 const t=points.findIndex(s=>s>=size*i)*Math.PI/360,side=Math.abs(Math.sin(t)),angle=12*Math.sin(2*t);
 const width=Math.min(size*(.79-.21*side**3),w*(phone?.206-.062*side**3:.144)),high=Math.min(size*(.56+.21*side**4),h*.15);
 a.style.width=width+'px';a.style.height=high+'px';a.style.setProperty('--undo',-angle+'deg');
 return {a,left:x*Math.sin(t),top:-y*Math.cos(t),angle}
 });drawOrbit()
}
function drawOrbit(){
 const p=calm.matches?0:Math.min(1,Math.max(0,-stage.getBoundingClientRect().top/height));
 for(const {a,left,top,angle} of layout)a.style.transform='translate('+left*(1+p*.66)+'px,'+(top*(1+p*.2)+p*height*.12)+'px) rotate('+angle*(1-p)+'deg)';
 orbit.style.opacity=1-p**2
}
new ResizeObserver(arrange).observe(stage);arrange();
window.addEventListener('scroll',drawOrbit,{passive:true});
document.querySelectorAll('.client-project-link').forEach((link,i)=>{
 const box=document.createElement('div');box.className='preview-box';link.prepend(box);box.append(link.querySelector('img'));preview(link,box,i?'inmo-long-march-5':'inmo-arpop')
})



{
 const film=document.querySelector('#blender-scenes video');
 const markers=[...document.querySelectorAll('#blender-scenes [data-time]')];
 let pending=null;
 function jumpScene(){
   if(pending===null||!film.controls||film.readyState<1)return;
   film.currentTime=pending;
   pending=null;
   film.play().catch(()=>{});
 }
 for(const marker of markers)marker.onclick=()=>{
   pending=Number(marker.dataset.time);
   if(film.controls&&!film.readyState)film.load();
   jumpScene();
 };
 film.addEventListener('loadedmetadata',jumpScene);
 film.addEventListener('timeupdate',()=>{
   const active=markers.filter(m=>Number(m.dataset.time)<=film.currentTime).pop();
   markers.forEach(m=>m===active?m.setAttribute('aria-current','true'):m.removeAttribute('aria-current'));
 });
}
