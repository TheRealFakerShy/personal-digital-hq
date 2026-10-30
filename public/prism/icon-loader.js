// Retry the same game icon through the static image endpoint, once.
export function fallbackIconURL(src){
 try{const u=new URL(src),path=u.searchParams.get('path'),m=path?.match(/^ui\/icon\/(\d{6})\/(\d{6})\.tex$/);return u.hostname==='v2.xivapi.com'&&m?'https://xivapi.com/i/'+m[1]+'/'+m[2]+'.png':null;}catch{return null;}
}
export function bindIconFallbacks(root){
 for(const img of root.querySelectorAll('img')){
  let retried=false;
  const failed=()=>{const alternate=!retried&&fallbackIconURL(img.src);if(alternate){retried=true;img.src=alternate;return;}img.onerror=null;if(img.closest('.icon')&&!img.classList.contains('source-icon')&&!img.classList.contains('materia-gem')){const label=img.closest('.icon').getAttribute('aria-label')??'';img.replaceWith(Object.assign(document.createElement('span'),{textContent:label.slice(0,1)||'◇'}));}else img.remove();};
  img.onerror=failed;if(img.complete&&img.naturalWidth===0&&img.currentSrc)failed();
 }
}
