import {anatomy} from "./tide-specimens";
import { school, shores, type Run } from "./tideglass";

type Pen=CanvasRenderingContext2D;
const W=1200,H=630,sea=352;
const palettes=[
  ["#171b48","#853f75","#fa8065","#ffd185","#783c60","#422d54","#171936","#251e46"],
  ["#092d4b","#387794","#69c6bf","#ffedb1","#437285","#265361","#0d293e","#0a2939"],
  ["#11102e","#3a3171","#b46299","#ffb498","#563779","#302551","#181837","#1b183e"],
  ["#070f2b","#243479","#575aac","#9abff4","#483f92","#292f70","#0c1439","#131845"]
];
function rand(seed:number){
  return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
}
function disk(c:Pen,x:number,y:number,r:number,color:string){
  c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();
}
function fill(c:Pen,points:number[],color:string){
  c.fillStyle=color;c.beginPath();c.moveTo(points[0],points[1]);
  for(let i=2;i<points.length;i+=2)c.lineTo(points[i],points[i+1]);
  c.closePath();c.fill();
}
function glow(c:Pen,x:number,y:number,r:number,color:string){
  const g=c.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,color+"b0");g.addColorStop(.5,color+"3c");g.addColorStop(1,color+"00");
  c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);
}
function stroke(c:Pen,x:number,y:number,X:number,Y:number,color:string,w=1){
  c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.strokeStyle=color;c.lineWidth=w;c.stroke();
}
function pine(c:Pen,x:number,y:number,h:number,color:string){
  stroke(c,x,y,x,y-h,color,Math.max(1,h*.025));
  for(let i=0;i<8;i++){
    const w=(i+3)*h*.018,t=y-h+i*h*.095;
    fill(c,[x,t,x+w,t+h*.27,x,t+h*.22,x-w,t+h*.26],color);
  }
}

// The sky and shoreline are painted once per location. The foreground runs separately.
export function paintShore(c:Pen,site:number){
  const rng=rand(813+site*733),p=palettes[site],sun=site===1?540:778,sy=site===3?136:182;
  const sky=c.createLinearGradient(0,0,0,sea);
  sky.addColorStop(0,p[0]);sky.addColorStop(.44,p[1]);sky.addColorStop(.77,p[2]);sky.addColorStop(1,p[3]);
  c.fillStyle=sky;c.fillRect(0,0,W,H);
  for(let i=0;i<(site===3?1050:260);i++){
    const x=rng()*W,y=rng()*260;
    disk(c,x,y,rng()*1.4,i%3?"#ffebd583":"#f0fbff");
    if(i%51===0){stroke(c,x-4,y,x+4,y,"#fff6cbb0");stroke(c,x,y-5,x,y+5,"#fff6cbb0");}
  }
  if(site===3){
    for(let i=0;i<950;i++){
      const x=rng()*W,y=205-0.15*x+(rng()+rng()-1)*112;
      disk(c,x,y,rng()*1.5,"#feecff88");
    }
    for(let i=0;i<3;i++)stroke(c,180+i*280,150-i*26,300+i*280,90-i*26,"#d4ffff99",1.7);
  }
  glow(c,sun,sy,246,site===3?"#9cbaff":"#ffc184");
  const radius=[80,48,64,66][site];
  disk(c,sun,sy,radius,site===0?"#ffdeb0":"#fff8da");
  for(let i=0;i<26;i++){
    const x=rng()*W,y=42+rng()*255,len=40+rng()*250;
    for(let j=0;j<14;j++){
      const a=rng()*len;
      c.fillStyle=site>1?"#d29ad71f":"#ffccae28";
      c.fillRect(x+a,y-Math.sin(a/len*Math.PI)*rng()*23,10+len*rng()*.6,1+rng()*4);
    }
  }
  for(let n=0;n<3;n++){
    const ridge=(x:number)=>sea-(3-n)*21-(site===3?185:96)*Math.pow(Math.abs(x-645)/650,1.4)
      +Math.sin(x*.013+n*3+site)*22+Math.sin(x*.03+n)*6+Math.sin(x*.067)*3;
    const path=[-10,sea];
    let noise=0;
    for(let x=-10;x<=W+10;x+=3){
      noise=noise*.88+rng()*5-2.5;
      const y=Math.min(sea,ridge(x)+noise);
      path.push(x,y);
      if(site===1||site===3)pine(c,x,y+4,4+rng()*(n*9+7),p[4+n]);
    }
    fill(c,[...path,W+10,sea],p[4+n]);
  }
  if(site===2){
    for(let i=0;i<70;i++){
      const x=i*18,y=sea-20-rng()*109-(i<23?68:0),width=15+rng()*31;
      c.fillStyle=i%3?p[6]:p[5];c.fillRect(x,y,width,sea-y);
      if(i%5===0){stroke(c,x+7,y,x+7,y-39,p[6],2);disk(c,x+7,y-39,2,"#ff9080");}
      for(let j=0;j<32;j++){
        const wy=y+8+Math.floor(j/3)*10;
        if(wy>sea)break;
        c.fillStyle=["#f7a478","#ffdcb8","#9cbaed","#777de1","#33214b"][Math.floor(rng()*5)];
        c.fillRect(x+3+(j%3)*6,wy,3,5);
      }
    }
    for(const x of [300,950]){
      fill(c,[x-12,sea,x-5,95,x+6,95,x+14,sea],p[6]);
      for(let i=-7;i<=7;i++){
        const X=x+i*42;
        stroke(c,x,100+Math.abs(i)*6,X,308,"#fdcfb398",2);
        disk(c,X,303,2.5,"#ffe7aa");
      }
      disk(c,x,92,4,"#ff7d91");glow(c,x,92,22,"#ff99b1");
    }
    c.fillStyle=p[6];c.fillRect(0,309,W,13);
  }
  if(site===0){
    fill(c,[0,sea,0,278,150,262,262,280,305,302,408,329,439,sea],p[6]);
    for(let i=0;i<48;i++)disk(c,rng()*310,310,12+rng()*33,p[6]);
    c.fillStyle="#2c2341";c.fillRect(137,239,119,49);
    fill(c,[120,242,147,212,238,212,266,242],"#161936");
    c.fillStyle="#f4b47b";
    for(let i=0;i<4;i++)c.fillRect(150+24*i,251,11,15);
    fill(c,[239,289,255,124,290,124,307,289],"#ffe0b0");
    fill(c,[239,289,255,124,272,124,268,289],"#bd7980");
    for(let i=0;i<2;i++){
      const y=160+i*67;
      fill(c,[251-i*7,y,294+i*7,y,297+i*7,y+26,248-i*7,y+26],"#a93d45");
    }
    c.fillStyle=p[6];c.fillRect(243,112,59,14);c.fillRect(251,79,43,37);
    fill(c,[244,82,272,59,302,82],p[6]);stroke(c,272,66,272,44,p[6],3);
    c.fillStyle="#fff7c8";c.fillRect(257,87,31,22);glow(c,272,97,63,"#fff3a0");
    fill(c,[280,93,600,65,600,127,280,100],"#ffe5981f");
    for(let i=0;i<14;i++)pine(c,14+rng()*116,291,26+rng()*77,p[6]);
  }
  if(site===1){
    for(let i=0;i<66;i++)pine(c,800+rng()*450,359,30+rng()*175,p[6]);
    c.fillStyle="#663e42";c.fillRect(877,284,108,56);
    fill(c,[862,288,909,245,973,245,1006,288],"#172b42");
    for(let i=0;i<3;i++){c.fillStyle="#ffc47c";c.fillRect(892+28*i,295,14,22);}
    glow(c,930,302,77,"#ffb058");
  }
  const water=c.createLinearGradient(0,sea,0,H);
  water.addColorStop(0,p[4]);water.addColorStop(.42,p[5]);water.addColorStop(1,p[7]);
  c.fillStyle=water;c.fillRect(0,sea,W,H-sea);
  for(let i=0;i<4700;i++){
    const t=rng(),y=sea+t*(H-sea),x=rng()*W;
    c.fillStyle=i%3?p[2]+"29":p[0]+"8c";
    c.fillRect(x,y,3+rng()*(19+t*55),.6+t*rng()*2);
  }
  const lights=site===2?[sun,134,300,360,960,1010,1110]:[sun,site===1?930:site===0?273:552];
  for(const x of lights)for(let j=0;j<540;j++){
    const pct=rng(),spread=(x===sun?75:27)+pct*80;
    c.fillStyle=(x===sun?"#ffebae":p[3])+(rng()>.5?"78":"32");
    c.fillRect(x+(rng()-rng())*spread,sea+pct*(x===sun?269:129),2+rng()*19,.5+rng()*2);
  }
  for(let i=0;i<7;i++){
    const x=437+i*46,y=126+Math.sin(i*2)*17;
    c.strokeStyle="#281830";c.lineWidth=2;c.beginPath();c.moveTo(x-8,y-3);c.quadraticCurveTo(x,y-3,x,y+3);c.quadraticCurveTo(x+3,y-4,x+11,y-4);c.stroke();
  }
  const near="#0b1024";
  for(let i=0;i<38;i++){
    const x=i*40;
    fill(c,[x-80,H,x,H-33-rng()*42+Math.min(60,x/6),x+80,H],near);
  }
  for(let i=0;i<90;i++){
    const x=rng()*220*(i%2?1:-1)+(i%2?0:W);
    stroke(c,x,H,x+rng()*48-23,H-20-rng()*108,near,3);
  }
  for(let j=0;j<8;j++){
    const x=80+j*46;
    fill(c,[x,535,x+44,535,x+7,H,x-48,H],"#30223b");
    stroke(c,x,535,x+44,535,"#a06561",3);
    for(let i=0;i<9;i++){
      const y=538+rng()*89;
      stroke(c,x-(y-535)*.49+5,y,x-(y-535)*.49+17+rng()*21,y,"#160f26",2);
    }
  }
  c.fillStyle=near;c.fillRect(372,490,34,88);
  c.fillStyle="#ffcf7b";c.fillRect(378,454,22,28);
  c.strokeStyle=near;c.lineWidth=6;c.strokeRect(375,451,28,34);
  fill(c,[367,453,389,435,411,453],near);
  glow(c,389,468,74,"#ffae47");
}

export function fish(c:Pen,id:number,x:number,y:number,scale:number){
  const shape=anatomy(id);
  c.save();c.translate(x,y);c.scale(scale,Math.abs(scale));c.translate(-90,-41);
  for(const layer of shape.paths){c.fillStyle=layer.fill;c.fill(new Path2D(layer.d));}
  for(const point of shape.dots)disk(c,point.x,point.y,point.r,point.fill);
  c.restore();
}

export function animate(c:Pen,base:HTMLCanvasElement,id:number,run:Run,t:number){
  c.drawImage(base,0,0);
  const site=Math.floor(id/4),ink=shores[site].color;
  for(let i=0;i<85;i++){
    const x=i*139%W+Math.sin(t+i)*11,y=sea+11+i*109%211;
    c.globalAlpha=.25+.22*Math.sin(i+t*1.8);
    stroke(c,x,y,x+6+i%20,y,ink,2);
  }
  c.globalAlpha=1;
  if(site===2)for(let i=0;i<124;i++){
    const y=(t*345+i*107)%H,x=(i*53-y*.16+W)%W;
    stroke(c,x,y,x-2,y+15,"#c4e7ff52",1.4);
  }
  const fight=run.stage==="fight",bite=run.stage==="bite";
  const x=fight?712-run.landed*2+Math.sin(t*3)*53:662;
  const y=fight?471+Math.sin(t*9)*9:bite?480:450+Math.sin(t*2.8)*4;
  if(fight){
    fish(c,id,x,y+8,-.8);
    c.globalAlpha=.68;
  }
  for(let i=0;i<3;i++){
    const r=10+((i*22+t*(bite?76:24))%66);
    c.beginPath();c.ellipse(x,y,r,r/5,0,0,2*Math.PI);c.strokeStyle=bite?"#fffdc1":"#fcdfaf99";c.lineWidth=bite?4:2;c.stroke();
  }
  c.globalAlpha=1;
  if(run.stage==="caught"){
    glow(c,627,439,121,school[id].color);fish(c,id,627,439,1.5);
  }else{
    const tip=305+(fight?run.line*.91:0);
    c.strokeStyle="#fff5deae";c.lineWidth=1.7;c.beginPath();c.moveTo(528,tip);
    c.quadraticCurveTo(568,tip+63,x,y);c.stroke();
    c.lineWidth=6;c.strokeStyle="#14152b";c.beginPath();c.moveTo(219,575);c.quadraticCurveTo(411,tip-41,528,tip);c.stroke();
    if(!fight){
      glow(c,x,y-9,35,"#ffc689");
      stroke(c,x,y-36,x,y,"#ffffff",5);
      disk(c,x,y-8,10,"#fa5546");disk(c,x,y-34,5,"#fff4a6");
    }
  }
}
