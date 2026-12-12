import type { Scene } from "./night-lines";

type Pen = CanvasRenderingContext2D;
const W=1440, H=660;
const palettes=[
  ["#151d50","#824785","#fa8072","#ffd38b","#774876","#392f60","#211f43","#11152c","#ffda93"],
  ["#060d27","#112554","#1c4872","#5e9fa1","#254564","#172d51","#12203d","#080f21","#fff4d3"],
  ["#424fa0","#c781ae","#ffbea0","#fff0b9","#b7798c","#695581","#393565","#171e3c","#fff4c9"]
];
function generator(seed:number) {
  let state=seed;
  return ()=>{state=(Math.imul(1664525,state)+1013904223)>>>0;return state/4294967296;};
}
function ink(c:Pen){
  const box=(x:number,y:number,w:number,h:number,f:string)=>{c.fillStyle=f;c.fillRect(x,y,w,h);};
  const dot=(x:number,y:number,r:number,f:string)=>{c.fillStyle=f;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();};
  const polygon=(fill:string,...points:number[])=>{
    c.beginPath();c.moveTo(points[0],points[1]);
    for(let i=2;i<points.length;i+=2)c.lineTo(points[i],points[i+1]);
    c.closePath();c.fillStyle=fill;c.fill();
  };
  const line=(x:number,y:number,u:number,v:number,width:number,color:string)=>{
    c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.strokeStyle=color;c.lineWidth=width;c.stroke();
  };
  return {box,dot,polygon,line};
}

// A still plate for each ticket. Reuse it while only the train and air move.
export function paintCity(canvas:HTMLCanvasElement, scene:Scene){
  const {city,seed,light,weather}=scene;
  const rand=generator(70000*city+seed),c=canvas.getContext("2d")!;
  const {box,dot,polygon,line}=ink(c);
  const [top,mid,pink,horizon,mist,far,near,black,gold]=palettes[light];
  c.save();c.scale(canvas.width/W,canvas.height/H);
  const sky=c.createLinearGradient(0,0,0,435);
  [top,mid,pink,horizon].forEach((v,i)=>sky.addColorStop([0,.55,.83,1][i],v));
  c.fillStyle=sky;c.fillRect(0,0,W,H);
  for(let i=0;i<225;i++)dot(rand()*W,rand()*245,rand()**4*1.5+.28,i%3?"#fff9d8aa":"#fff5");
  const sx=[925,426,987,430][city]+rand()*40,sy=[249,119,235][light];
  const glow=c.createRadialGradient(sx,sy,0,sx,sy,240);
  glow.addColorStop(0,gold+"99");glow.addColorStop(1,gold+"00");c.fillStyle=glow;c.fillRect(0,0,W,500);
  dot(sx,sy,light===1?44:72,light===1?"#fffbe3":"#fff3bd");
  for(let i=0;i<48;i++){
    const x=rand()*W-120,y=60+rand()*267,w=35+rand()*280;
    polygon(i%3?pink+"59":gold+"55",x,y,x+w*.35,y-3,x+w*.53,y-6,x+w,y+1,x+w*.27,y+rand()*7);
  }
  for(let layer=0;layer<3;layer++){
    const pts:number[]=[0,473];
    for(let x=0;x<=W;x+=8){
      const h=city===2?165:city===3?32:city===1?90:125;
      const y=305+h*.4+layer*34-(.51+.22*Math.sin(x*.022+layer*8)+.3*Math.cos(x*.011+city)+.16*Math.cos(.05*x))*h+rand()*7;
      pts.push(x,y);
    }
    polygon([mist+"90",mist,far][layer],...pts,W,473);
  }
  function block(x:number,bottom:number,w:number,h:number,fill:string){
    const y=bottom-h;
    box(x,y,w,h,fill);box(x,y,w*.25,h,"#fff2");box(x,y,w,2,pink+"99");
    box(x+w*.2,y-5,w*.42,5,fill);
    if(h>100){box(x+w*.3,y-20,1.8,20,fill);dot(x+w*.3,y-20,1.6,"#ff9b86");}
    for(let cy=y+7;cy<bottom-4;cy+=9)for(let j=x+4;j<x+w-4;j+=8){
      const a=rand();if(a>.45)box(j,cy,4.6,3.5,a>.88?gold:a>.73?"#9ddbea":"#ffffff34");
    }
  }
  for(let row=0;row<2;row++){
    for(let x=-15;x<W;){
      const w=rand()*50+17,h=rand()*(city===3?172:city===0?107:49)+18;
      block(x,420+row*28,w,h*(row?.63:1),row?near:far);x+=w+rand()*7;
    }
  }
  if(city===3){
    for(let t=0;t<3;t++){
      const x=837+t*103;
      polygon(near,x,416,x+26,179,x+79,179,x+90,416);
      polygon(far,x,416,x+26,179,x+38,179,x+32,416);
      for(let k=0;k<32;k++){
        const y=188+k*7;
        line(x+28-k*.8,y,x+75+k*.3,y,2.3,rand()>.53?gold:"#9ec6e2aa");
      }
    }
    polygon(black,809,156,1173,145,1145,171,1108,184,866,184,828,173);
    line(823,162,1155,153,3,gold);
    for(let k=0;k<31;k++)dot(881+rand()*221,151+rand()*4,rand()*9+3,near);
    // Ferris wheel and its spoke lights
    for(let k=0;k<36;k++){
      const a=k*Math.PI/18,x=665+77*Math.cos(a),y=337+77*Math.sin(a);
      line(665,337,x,y,1.2,"#ffedd1aa");dot(x,y,3,black);dot(x,y,1.8,gold);
    }
    line(665,337,633,427,6,near);line(665,337,699,427,6,near);
  }else if(city===0){
    for(let i=0;i<3;i++){
      const w=143-i*23,y=335-i*54;
      box(474-w*.7,y,w*1.4,74,near);
      for(let x=478-w*.7;x<474+w*.7-7;x+=14)box(x,y+9,7,30,gold);
      polygon(black,474-w,y-16,474-w*.7,y-9,443,y-45,505,y-45,474+w*.7,y-9,474+w,y-16,474+w*.81,y+6,474-w*.81,y+6);
      line(474-w*.82,y+6,474+w*.82,y+6,3,gold);
    }
    box(471,151,6,35,black);dot(474,153,5,gold);
    block(1135,420,56,234,near);block(1201,420,70,153,near);
  }else{
    const x=city===2?445:900;
    for(let i=-2;i<=2;i++){
      const u=x+i*112;
      block(u-55,406,110,96,near);
      polygon(black,u-66,311,u,266,u+66,311);
    }
    block(x-36,382,72,190,near);
    polygon(black,x-43,193,x,city===2?82:116,x+43,193);box(x-1,95,2,65,black);
    box(x-33,199,66,54,near);dot(x,226,20,gold);dot(x,226,17,black);
    line(x,226,x-9,219,2,gold);line(x,226,x+9,217,2,gold);
    for(let i=0;i<620;i++){
      const a=rand()*W,y=407-45*Math.abs(Math.cos(a*.008))-rand()*27;
      dot(a,y,10+rand()*30,i%2?far:near);
    }
  }
  // Rippled water with reflected windows
  box(0,423,W,237,far);
  for(let j=0;j<205;j++){
    const y=423+j;
    c.drawImage(canvas,0,(421-j*.73)*canvas.height/H,canvas.width,1,rand()*12-6,y,W,1.1);
  }
  box(0,423,W,237,near+"98");
  for(let i=0;i<1250;i++){
    const x=rand()*W,y=423+rand()*206;
    box(x,y,rand()*34,.4+rand(),Math.abs(x-sx)<rand()*110?gold+"c0":rand()>.94?gold+"aa":pink+"4a");
  }
  for(let x=43;x<W;x+=155){
    polygon(black,x-17,525,x+87,525,x+47,554,x+47,620,x+22,620,x+22,554);
    box(x+22,554,4,52,mist);
  }
  box(0,515,W,20,black);box(0,517,W,2,pink);box(0,528,W,2,far);
  for(let i=0;i<55;i++)box(i*27,510,16,5,black);
  box(0,508,W,3,black);
  for(let x=28;x<W;x+=275){
    box(x,359,3,149,black);line(x,363,x+27,353,3,black);dot(x+27,354,4,gold);dot(x+27,354,10,gold+"33");
  }
  for(let i=0;i<600;i++){
    const x=rand()*W;
    dot(x,625+rand()*66+Math.sin(x*.02)*12,rand()*42,black);
  }
  for(let i=0;i<120;i++)dot(rand()*W,604+rand()*55,rand()*2.3,rand()>.5?gold+"88":"#97ead7aa");
  if(weather===1)box(0,0,W,H,"#1e335a45");
  c.restore();
}
export function drawFrame(canvas:HTMLCanvasElement,plate:HTMLCanvasElement,scene:Scene,position:number){
  const c=canvas.getContext("2d")!,{line,box,dot,polygon}=ink(c);
  c.drawImage(plate,0,0,canvas.width,canvas.height);
  c.save();c.scale(canvas.width/W,canvas.height/H);
  const x=(position/100)*2120-670;
  const dark="#131c36",gold="#ffe4a8";
  for(let index=0;index<4;index++){
    const u=x+index*159;
    box(u+14,488,126,17,dark);
    for(const dx of [25,40,110,125])dot(u+dx,501,6,dark);
    box(u,450,155,44,"#efdfbc");box(u,483,155,8,"#de503c");box(u,446,155,6,dark);
    box(u+45,441,60,5,"#394160");box(u+155,464,4,25,dark);
    for(let k=0;k<8;k++){
      box(u+5+k*18,457,15,21,dark);
      box(u+7+k*18,459,11,17,k===3||k===6?"#ffa668":gold);
      if((k+index)%3===0){dot(u+12+k*18,469,3,dark);box(u+9+k*18,472,6,4,dark);}
    }
  }
  polygon("#f6e3bd",x+631,449,x+643,452,x+670,482,x+670,494,x+631,494);
  polygon(dark,x+633,455,x+644,455,x+660,475,x+633,475);
  box(x+631,483,39,8,"#de503c");dot(x+665,483,4,gold);
  polygon("#ffeab635",x+665,481,x+820,462,x+828,516,x+665,487);
  const rand=generator(scene.seed);
  if(scene.weather===1)for(let i=0;i<680;i++){
    const u=(rand()*W+W-position*13)%W,v=(rand()*H+position*99)%H;
    line(u,v,u-2,v+rand()*18,1.3,"#e3f6ff65");
  }
  if(scene.weather===2)for(let i=0;i<8;i++){
    const p=(rand()+position/22)%1,u=rand()*W-p*310,v=rand()*89+p*176;
    c.globalAlpha=Math.sin(Math.PI*p);
    line(u,v,u+106,v-60,1.4,gold);dot(u,v,2.3,"#fff");
  }
  c.restore();
}
