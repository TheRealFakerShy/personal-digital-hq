import {motionAllowed} from './appearance.js?v=0.9.1';
// Event-driven surface light: one compositor frame per pointer event batch,
// no persistent render loop, no page-sized blur animation.
function mountSurfaceMotion(){
 let target=null,point=null,frame=0;
 const clear=()=>{if(target){target.style.removeProperty('--pointer-x');target.style.removeProperty('--pointer-y');target.classList.remove('pointer-active');target=null;}};
 document.addEventListener('pointermove',e=>{
  if(e.pointerType!=='mouse'||document.body.dataset.pointer==='off'||document.body.dataset.motion==='subtle'||!motionAllowed()){clear();return;}
  const el=e.target.closest('.glass,.design-gallery button,.gear-card');if(el!==target){clear();target=el;}if(!target)return;point={x:e.clientX,y:e.clientY};if(frame)return;
  frame=requestAnimationFrame(()=>{frame=0;if(!target||!point)return;const r=target.getBoundingClientRect();target.style.setProperty('--pointer-x',point.x-r.left+'px');target.style.setProperty('--pointer-y',point.y-r.top+'px');target.classList.add('pointer-active');});
 },{passive:true});
 document.addEventListener('pointerleave',clear);document.addEventListener('prism-appearance-ready',clear);document.addEventListener('visibilitychange',()=>{if(document.hidden)clear();});
 // Native scrolling remains untouched. Reveal once, then release each target.
 const observer='IntersectionObserver'in window?new IntersectionObserver(entries=>{for(const e of entries)if(e.isIntersecting){e.target.classList.add('is-visible');observer.unobserve(e.target);}},{rootMargin:'0px 0px 50px 0px',threshold:.03}):null;
 const seen=new WeakSet();function discover(){for(const el of document.querySelectorAll('.setting-section,.source-grid article,.library-card,.combat-lab')){if(seen.has(el))continue;seen.add(el);el.classList.add('reveal-surface');if(observer)observer.observe(el);else el.classList.add('is-visible');}}
 discover();new MutationObserver(discover).observe(document.getElementById('work'),{childList:true,subtree:true});
}

export function cinemaProgress(top,height,scroll,total,viewport){return {scene:Math.max(0,Math.min(1,-top/Math.max(1,height))),page:Math.max(0,Math.min(1,scroll/Math.max(1,total-viewport)))};}
export function mountMotion(){
 mountSurfaceMotion();const hero=document.querySelector('.intro');if(!hero)return;
 const stage=document.createElement('div');stage.className='cinema-stage';stage.setAttribute('aria-hidden','true');stage.innerHTML='<div class="cinema-core"></div><div class="cinema-ring ring-a"></div><div class="cinema-ring ring-b"></div><div class="cinema-ring ring-c"></div><div class="cinema-orbit"><i></i></div><div class="cinema-grid"></div>';hero.append(stage);
 const progress=document.createElement('div');progress.className='reading-progress';progress.setAttribute('aria-hidden','true');document.body.append(progress);
 let scheduled=false;const animations=new Set();function update(){scheduled=false;const r=hero.getBoundingClientRect(),p=cinemaProgress(r.top,r.height,scrollY,document.documentElement.scrollHeight,innerHeight),allowed=motionAllowed();document.documentElement.style.setProperty('--cinema-progress',allowed?p.scene:0);document.documentElement.style.setProperty('--page-progress',p.page);document.body.dataset.cinemaVisible=String(!document.hidden&&r.bottom>0&&r.top<innerHeight);if(!allowed)for(const a of animations)a.cancel();}
 const schedule=()=>{if(!scheduled){scheduled=true;requestAnimationFrame(update);}};
 addEventListener('scroll',schedule,{passive:true});addEventListener('resize',schedule,{passive:true});document.addEventListener('visibilitychange',()=>{if(document.hidden){document.body.dataset.cinemaVisible='false';for(const a of animations)a.cancel();}schedule();});document.addEventListener('prism-appearance-ready',schedule);matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change',schedule);update();
 const seen=new WeakSet(),reveal=entries=>{for(const entry of entries){if(!entry.isIntersecting)continue;const el=entry.target;observer.unobserve(el);if(!motionAllowed()||!el.animate)continue;const n=[...el.parentElement.children].indexOf(el),subtle=document.body.dataset.motion==='subtle',a=el.animate([{opacity:.15,transform:'translateY('+ (subtle?6:26)+'px)'},{opacity:1,transform:'none'}],{duration:subtle?200:650,delay:Math.min(n%6*55,275),easing:'cubic-bezier(.16,1,.3,1)'});animations.add(a);a.finished.catch(()=>{}).finally(()=>animations.delete(a));}};
 const observer='IntersectionObserver'in window?new IntersectionObserver(reveal,{threshold:.08}):null;
 function discover(){if(!observer)return;for(const el of document.querySelectorAll('#gear .gear-card,#metrics .metric'))if(!seen.has(el)){seen.add(el);observer.observe(el);}}
 const changes=new MutationObserver(()=>{discover();schedule();});for(const id of ['gear','metrics']){const el=document.getElementById(id);if(el)changes.observe(el,{childList:true});}discover();
}
