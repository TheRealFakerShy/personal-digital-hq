import {motionAllowed} from './appearance.js?v=0.7.0';
// Event-driven surface light: one compositor frame per pointer event batch,
// no persistent render loop, no page-sized blur animation.
export function mountMotion(){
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
