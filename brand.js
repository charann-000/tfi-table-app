(() => {
 const menu=document.querySelector('#menu'), body=document.body;
 function close(){body.classList.remove('expanded');menu.setAttribute('aria-expanded','false')}
 menu.onclick=()=>menu.setAttribute('aria-expanded',String(body.classList.toggle('expanded')));
 document.querySelector('nav').onclick=close;
 document.addEventListener('keydown',e=>{if(e.key==='Escape')close()});
 function route(){
  const local=body.classList.contains('local');
  const id=local?(['rules','faq','cards','play'].includes(location.hash.slice(1))?location.hash.slice(1):'home'):'online';
  if(local)document.querySelectorAll('main>section').forEach(s=>s.hidden=s.id!==id);
  document.querySelectorAll('nav a').forEach(a=>{
    if(a.dataset.page===id)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');
  });
  body.dataset.view=id;close();window.scrollTo(0,0)
 }
 addEventListener('hashchange',route);route();
 addEventListener("load",()=>requestAnimationFrame(()=>scrollTo(0,0)));
 const stage=document.querySelector('.stage');
 if(stage&&matchMedia('(hover:hover) and (prefers-reduced-motion:no-preference)').matches){
  stage.onpointermove=e=>{
   const r=stage.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;
   stage.style.setProperty('--rx',(0.5-y)*23+'deg');
   stage.style.setProperty('--ry',(x-0.5)*32+'deg');
   stage.style.setProperty('--light',x*100+'%');
  };
  stage.onpointerleave=()=>stage.removeAttribute('style')
 }
 if(location.protocol==='file:')document.querySelectorAll('a[href="/online"]').forEach(a=>a.href='http://127.0.0.1:3000/online');
})();

if (document.body.classList.contains('online')) {
 const hand=document.getElementById('hand');
 window.fitHand=()=>{
   const first=hand.firstElementChild, count=hand.childElementCount;
   if (!first || count<2) return;
   const width=first.offsetWidth, space=hand.clientWidth-2*parseFloat(getComputedStyle(hand).paddingLeft);
   const step=Math.max(34,Math.min(width+8,(space-width)/(count-1)));
   hand.style.setProperty('--overlap',(step-width)+'px');
 };
 new ResizeObserver(window.fitHand).observe(hand);
 const reduced=matchMedia('(prefers-reduced-motion:reduce)');
 const target='#hand button,#face,.pile-card';
 function reset(card){
   card.classList.remove('lit');
   for(const k of ['--pitch','--yaw','--gx','--gy'])card.style.removeProperty(k);
 }
 document.addEventListener('pointermove',event=>{
   const card=event.target.closest(target);
   if(!card || reduced.matches || event.pointerType==='touch')return;
   const r=card.getBoundingClientRect();
   const x=(event.clientX-r.left)/r.width, y=(event.clientY-r.top)/r.height;
   card.classList.add('lit');
   card.style.setProperty('--pitch',(0.5-y)*23+'deg');
   card.style.setProperty('--yaw',(x-0.5)*31+'deg');
   card.style.setProperty('--gx',x*100+'%');
   card.style.setProperty('--gy',y*100+'%');
 });
 document.addEventListener('pointerout',e=>{
   const card=e.target.closest(target);
   if(card && !card.contains(e.relatedTarget))reset(card);
 });
 const face=document.getElementById('face');
 let last='';
 new MutationObserver(()=>{
   const name=face.textContent;
   if(name===last)return;
   last=name;
   if(!reduced.matches)face.animate([
     {transform:'perspective(800px) translateY(-15px) rotateY(-74deg) rotateZ(6deg)',opacity:.45},
     {transform:'perspective(800px) rotateY(0deg)',opacity:1}
   ],{duration:390,easing:'cubic-bezier(.2,.75,.25,1)'});
 }).observe(face,{childList:true});
 hand.addEventListener('click',()=>{
   const card=hand.querySelector('.selected');
   if(card&&!reduced.matches)card.animate([
     {transform:'perspective(700px) rotateY(-23deg) scale(.94)'},
     {transform:'perspective(700px) rotateY(6deg) scale(1.04)'},
     {transform:'perspective(700px) rotateY(0deg)'}
   ],{duration:320});
 });
}
