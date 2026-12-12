import { cars, paints, distanceAt, standings, minTime, maxTime, type Finish, type FinishFrame } from "./finish-camera";

const repeat = (n:number, paint:(i:number)=>string) => Array.from({length:n},(_,i)=>paint(i)).join("");
const label = (x:number,y:number,text:string,colour="#e6edf8",size=22) =>
  `<text x="${x}" y="${y}" font-family="Consolas,monospace" font-size="${size}" font-weight="bold" fill="${colour}">${text}</text>`;
const rect = (x:number,y:number,w:number,h:number,fill:string,r=0) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}"/>`;

// Nose at x=0, rear at x=250. Road scale is 50 drawing units per metre.
export function racer(i:number) {
  const paint = paints[i];
  const side = `<path d="M38 28L97 52L47 16L109 49M205 23L151 49L204 14L174 47" fill="none" stroke="#080d14" stroke-width="4"/>
    <path d="M8 6L27 5L19 34L10 46H0Z" fill="#101523"/>
    <path d="M3 29L9 8H23L18 15H11L8 30Z" fill="${paint}"/>
    <path d="M11 35L15 20H21L16 36Z" fill="#9babbd"/>
    <path d="M75 43Q77 18 109 20L168 28L199 42L160 48Z" fill="#090f17"/>
    <path d="M83 39Q91 18 119 24L166 32L185 44L124 40Z" fill="${paint}"/>
    <path d="M93 36Q99 25 116 28L152 33L110 33Z" fill="white" opacity=".52"/>
    <path d="M118 36L169 36L185 44L148 40Z" fill="#263346"/>
    ${[35,186].map((x,k)=>`${rect(x,0,36+k*4,21,"#070b11",6)}${rect(x+2,3,32+k*4,3,"#445061",2)}${rect(x+1,15,34+k*4,1.5,"#80919f")}${rect(x+4,8,28+k*4,4,"#19202c")}`).join("")}`;
  return `<g>${side}<g transform="translate(0 100) scale(1 -1)">${side}</g>
    ${rect(213,30,29,40,"#0a101c",4)}${rect(229,16,21,68,"#111722",3)}
    ${rect(233,16,7,68,paint)}${rect(244,22,2,56,"#a1b4bf")}
    <path d="M0 46L70 40L95 35L147 39L217 45L220 55L147 61L95 65L70 60L0 54Z" fill="${paint}"/>
    <path d="M1 47L95 42L85 48L1 50Z" fill="white" opacity=".68"/>
    <path d="M2 53L84 53L105 62L70 58Z" fill="black" opacity=".3"/>
    <ellipse cx="114" cy="50" rx="25" ry="13" fill="#0b1320"/>
    <circle cx="116" cy="50" r="10" fill="#f7f3de"/><path d="M112 42Q104 50 112 58L115 56L115 44Z" fill="#194862"/>
    <path d="M127 40Q87 34 97 50Q87 66 127 60M96 50H85" fill="none" stroke="#435365" stroke-width="4"/>
    ${rect(137,44,57,12,"#19202e",5)}${rect(144,45,17,10,paint,4)}
    <g transform="translate(173 50) rotate(90)">${label(-10,6,cars[i],"#fff",16)}</g></g>`;
}
export const bodies = cars.map((_,i)=>racer(i));
export const roadX = (race:Finish, i:number,t:number) => 425+50*distanceAt(race.lanes[i],t);
export const rowY = (i:number) => 63+130*i;
export const tapeX = (t:number) => 100+(t+30)*4.8;
export const view = "0 0 1080 480";
const backdrop = rect(0,0,1080,480,"#101927")+rect(0,42,1080,396,"#263343")+
  repeat(2,i=>rect(0,177+i*130,1080,2,"#455468"));
export const road = backdrop+
  repeat(2,k=>repeat(24,i=>rect(i*45,k?438:30,45,12,i%2?"#f25838":"#e8e6da")))+
  repeat(3,i=>[83,136].map(y=>rect(0,y+i*130,1080,11,"#202c3b")).join(""))+
  repeat(36,i=>rect(0,44+i*11,1080,1,"#ffffff08"))+
  repeat(33,i=>repeat(2,j=>rect(425+j*12,42+i*12,12,12,(i+j)%2?"#141b27":"#e8e7d9")))+
  rect(422,28,3,425,"#fdff99")+label(347,22,"0 m","#fdff99")+
  repeat(4,i=>label(160+i*250,473,["−5 m","0 m","+5 m","+10 m"][i],"#bbcad9",19))+
  label(38,22,"←","#fff",25)+label(884,22,"LJL / 019","#9eb1c9",18);
export const laneTags = cars.map((c,i)=>rect(12,rowY(i)+28,72,44,"#0b121e",9)+label(21,rowY(i)+59,"#"+c,paints[i],27)).join("");

export function strip(race:Finish) {
  const grid = repeat(10,i=>{const t=i*20-20,x=tapeX(t);return rect(x,42,1,396,"#536476")+label(x-10,26,String(t),"#c8d6ea",21);});
  return backdrop+grid+label(25,26,"ms")+laneTags+standings(race).map((r,i)=>{
    const start=tapeX(r.arrival),width=tapeX(r.tail)-start,y=rowY(i);
    return `<g transform="translate(${start} ${y}) scale(${width/250} 1)">${bodies[i]}</g>`+
      rect(start-1,y-12,2,114,paints[i])+rect(start-5,y-12,10,5,paints[i])+
      rect(tapeX(r.previous),y+103,4.8*race.step,6,"#87a4b6")+
      `<path d="${repeat(Math.floor((160-race.phase)/race.step)+1,j=>"M"+tapeX(race.phase+j*race.step)+" "+(y+103)+"v6")}" stroke="#d3deee" stroke-width="2"/>`+
      rect(tapeX(r.hit)-4,y+100,8,12,"#fdff99",2);
  }).join("")+label(103,467,"−30","#90a6c4",19)+label(937,467,"+170 →","#90a6c4",19);
}
export const cursor = (time:number,mark:number) => `<path d="M${tapeX(mark)} 34v410" stroke="white" stroke-dasharray="8 6" stroke-width="3"/><path d="M${tapeX(time)} 34v410" stroke="#fdff99" stroke-width="3"/>`;
export function photograph(frame:FinishFrame, motion=false) {
  const {race,time,mark}=frame;
  const move = (x:number,end:number) => motion?`<animateTransform attributeName="transform" type="translate" from="${x} 0" to="${end} 0" dur="6s" repeatCount="indefinite"/>`:"";
  const start = motion?minTime:time;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1030" viewBox="0 0 1080 1030">${rect(0,0,1080,1030,"#101927")}${road}${cars.map((_,i)=>{
    const x=roadX(race,i,start);
    return `<g transform="translate(${x} 0)">${move(x,roadX(race,i,maxTime))}<g transform="translate(0 ${rowY(i)})">${bodies[i]}</g></g>`;
  }).join("")}${laneTags}${label(28,522,`LJL   /   ${motion?"−30 → 100":time} ms    ·    Δt ${race.step} ms    ·    φ ${race.phase} ms`)}
    <g transform="translate(0 550)">${strip(race)}<g transform="translate(${tapeX(start)} 0)">${move(tapeX(start),tapeX(maxTime))}${rect(-1.5,35,3,409,"#fdff99")}</g><path d="M${tapeX(mark)} 34v410" stroke="white" stroke-dasharray="8 6" stroke-width="3"/></g></svg>`;
}
