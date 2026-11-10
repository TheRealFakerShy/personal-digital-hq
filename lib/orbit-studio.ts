export type OrbitState = { p:number; q:number; radius:number; phase:number; width:number; palette:"lagoon"|"ember"|"iris"|"graphite"; transparent:boolean };
export const orbitPalettes = {
  lagoon:{background:"#091c25",stroke:"#6df1d1",accent:"#78aaff"},
  ember:{background:"#211417",stroke:"#ffb87a",accent:"#ff7696"},
  iris:{background:"#19162b",stroke:"#c6b2ff",accent:"#87e5ed"},
  graphite:{background:"#f1ede3",stroke:"#253b3a",accent:"#a44c33"},
} as const;
export const defaultOrbit:OrbitState={p:2,q:-7,radius:75,phase:30,width:2,palette:"lagoon",transparent:false};
export const orbitPresets:OrbitState[]=[defaultOrbit,{...defaultOrbit,p:1,q:6,radius:50,phase:0,palette:"ember"},{...defaultOrbit,p:3,q:-4,radius:90,phase:90,palette:"iris"},{...defaultOrbit,p:4,q:6,radius:60,phase:45,palette:"graphite"},{...defaultOrbit,p:1,q:0,radius:65,phase:90},{...defaultOrbit,p:1,q:1,radius:100,phase:180,palette:"graphite"}];
export const orbitPresetNames={en:["Crossing currents","Soft loops","Counterturn","A shared factor","One fixed arm","A still point"],zh:["交织的流线","柔和环线","反向旋转","共同的因数","一根静止的臂","停在一个点"]};
export function validOrbit(value:unknown):value is OrbitState {
  if(!value||typeof value!=="object")return false;const s=value as OrbitState;
  return Number.isInteger(s.p)&&s.p>=1&&s.p<=8&&Number.isInteger(s.q)&&s.q>=-12&&s.q<=12&&Number.isInteger(s.radius)&&s.radius>=0&&s.radius<=100&&Number.isInteger(s.phase)&&s.phase>=0&&s.phase<=359&&Number.isInteger(s.width)&&s.width>=1&&s.width<=6&&Object.hasOwn(orbitPalettes,s.palette)&&typeof s.transparent==="boolean";
}
export function orbitGcd(a:number,b:number):number {a=Math.abs(a);b=Math.abs(b);while(b){const next=a%b;a=b;b=next;}return a;}
export function orbitPeriod(s:OrbitState){
  const stationary=s.p===s.q&&s.radius===100&&s.phase===180;
  const divisor=s.radius===0?s.p:orbitGcd(s.p,s.q);
  return {stationary,divisor,end:2*Math.PI/divisor,firstTurns:stationary?0:s.p/divisor,secondTurns:stationary||s.radius===0?0:s.q/divisor};
}
export function orbitPoint(s:OrbitState,t:number){const a=s.p*t,b=s.q*t+s.phase*Math.PI/180,r=s.radius/100;return {x:Math.cos(a)+r*Math.cos(b),y:Math.sin(a)+r*Math.sin(b),ax:Math.cos(a),ay:Math.sin(a)};}
export function orbitTrace(s:OrbitState,preview=false){
  if(!validOrbit(s))throw Error("invalid-orbit");
  const period=orbitPeriod(s),segments=Math.max(preview?192:768,Math.max(Math.abs(period.firstTurns),Math.abs(period.secondTurns))*(preview?48:256));
  const points=Array.from({length:segments+1},(_,i)=>orbitPoint(s,period.end*i/segments));
  let length=0;for(let i=1;i<points.length;i++)length+=Math.hypot(points[i].x-points[i-1].x,points[i].y-points[i-1].y);
  const same=s.p===s.q,amplitude=Math.hypot(1+s.radius/100*Math.cos(s.phase*Math.PI/180),s.radius/100*Math.sin(s.phase*Math.PI/180));
  const minimum=same?amplitude:Math.abs(1-s.radius/100),maximum=same?amplitude:1+s.radius/100;
  const path=points.map((p,i)=>`${i?"L":"M"}${(360+p.x*150).toFixed(3)} ${(360-p.y*150).toFixed(3)}`).join("");
  return {period,segments,points,path,length:period.stationary?0:length,minimum:period.stationary?0:minimum,maximum:period.stationary?0:maximum};
}
export function orbitHash(state:OrbitState){return "#orbit="+encodeURIComponent(JSON.stringify({v:1,art:state}));}
export function readOrbit(raw:string):OrbitState|null {
  if(raw.length>3000)return null;try{const value=JSON.parse(raw.startsWith("#orbit=")?decodeURIComponent(raw.slice(7)):raw);if(value.v!==1||!validOrbit(value.art))return null;const s=value.art;return {p:s.p,q:s.q,radius:s.radius,phase:s.phase,width:s.width,palette:s.palette,transparent:s.transparent};}catch{return null;}
}
export function orbitRecipe(state:OrbitState){return JSON.stringify({v:1,art:state},null,2);}
export function orbitSvg(state:OrbitState){
  const trace=orbitTrace(state),colours=orbitPalettes[state.palette];
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1600" viewBox="0 0 720 720" role="img" aria-labelledby="title desc"><title id="title">Orbit Studio</title><desc id="desc">Two rotating vectors; p=${state.p}, q=${state.q}, radius=${state.radius}%, phase=${state.phase} degrees. Complete trace.</desc><metadata>${orbitRecipe(state)}</metadata><defs><linearGradient id="ink" gradientUnits="userSpaceOnUse" x1="60" y1="60" x2="660" y2="660"><stop stop-color="${colours.stroke}"/><stop offset="1" stop-color="${colours.accent}"/></linearGradient></defs>${state.transparent?"":`<rect width="720" height="720" fill="${colours.background}"/>`}${trace.period.stationary?`<circle cx="360" cy="360" r="${state.width}" fill="${colours.stroke}"/>`:`<path d="${trace.path}" fill="none" stroke="url(#ink)" stroke-width="${state.width}" stroke-linecap="round" stroke-linejoin="round"/>`}</svg>`;
}
