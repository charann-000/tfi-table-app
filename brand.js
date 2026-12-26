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
