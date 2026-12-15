"use client";
import {useEffect,useRef,useState} from "react";
import {fish} from "@/lib/tide-art";
import {school,type Book} from "@/lib/tideglass";
import {saveBrowserFile} from "@/lib/browser-download";
import s from "./tide.module.css";

const lights=[
  {zh:"浅海",en:"Lagoon",sky:"#40b2ba",deep:"#102348"},
  {zh:"夜礁",en:"Night reef",sky:"#48427f",deep:"#070f26"},
  {zh:"琥珀",en:"Amber",sky:"#c27a53",deep:"#16213a"}
];

function seabed(ctx:CanvasRenderingContext2D,light:number){
  const gradient=ctx.createLinearGradient(0,0,0,675);
  gradient.addColorStop(0,lights[light].sky);gradient.addColorStop(.89,lights[light].deep);
  ctx.fillStyle=gradient;ctx.fillRect(0,0,1200,675);
  for(let i=0;i<16;i++){
    const x=(i*211)%1500;
    ctx.fillStyle="#fff4ca0b";
    ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x+28,0);ctx.lineTo(x-105,675);ctx.lineTo(x-402,675);ctx.fill();
    ctx.fillStyle="#caf6e434";ctx.fillRect(x,4+i%4*3,110,3);
  }
  for(let i=0;i<550;i++){
    ctx.fillStyle=i%3?"#c5ffe43b":"#ffe8b859";
    ctx.fillRect(i*541%1200,i*i*161%665,i%4,2);
  }
  for(let i=0;i<100;i++){
    const x=i*13,h=35+Math.sin(i*.2)*28+45*Math.cos(x/388)**4;
    ctx.beginPath();ctx.arc(x,680,h,0,Math.PI*2);ctx.fillStyle="#08162b";ctx.fill();
    for(let j=0;j<3;j++){
      const top=660-h*(j+1)*.88;
      ctx.beginPath();ctx.moveTo(x,685);ctx.quadraticCurveTo(x+18,top+40,x+j*11,top);
      ctx.quadraticCurveTo(x+36,top+58,x+9,685);ctx.fillStyle=j%2?"#0b1e34":"#122c3c";ctx.fill();
    }
  }
}

export function Aquarium({book,zh}:{book:Book;zh:boolean}){
  const [open,toggle]=useState(false),[light,change]=useState(0),[paused,stop]=useState(false);
  const clock=useRef(0);
  const canvas=useRef<HTMLCanvasElement>(null);
  const collected=book.flatMap((item,id)=>item?[id]:[]);
  const group=(collected.length?collected:[0,5,11,13]).join(",");
  useEffect(()=>{
    const el=canvas.current,ctx=el?.getContext("2d");
    if(!open||!el||!ctx)return;
    const ids=group.split(",").map(Number);
    const base=document.createElement("canvas");
    base.width=1200;base.height=675;seabed(base.getContext("2d")!,light);
    const pref=matchMedia("(prefers-reduced-motion: reduce)");
    let frame=0,time=clock.current,last=0,visible=true;
    function draw(now:number){
      if(!ctx)return;
      if(now-last>=40||!last){
        if(last&&!paused&&!pref.matches&&document.documentElement.dataset.motionChoice!=="reduced")time+=Math.min(.07,(now-last)/1000);
        clock.current=time;last=now;
        ctx.drawImage(base,0,0);
        for(let i=0;i<48;i++){
          const x=50+i*733%1100+Math.sin(i+time)*8,y=675-(i*187+time*(12+i%9))%675;
          ctx.beginPath();ctx.arc(x,y,2+i%6,0,2*Math.PI);ctx.strokeStyle="#b9ffff60";ctx.stroke();
        }
        ids.forEach((id,i)=>{
          const phase=time*(.125+id%5*.023)+i*2.37+1.9;
          const x=600+Math.sin(phase)*427,y=110+(i*149%400)+Math.cos(phase*4)*24;
          const size=(.6+school[id].cm/195)*(ids.length<6?1.25:.87);
          ctx.save();ctx.translate(x,y);ctx.rotate(.045*Math.sin(phase*11));
          ctx.scale(Math.tanh(9*Math.cos(phase)),1);
          fish(ctx,id,0,0,size);ctx.restore();
        });
      }
      if(visible&&!paused&&!pref.matches&&document.documentElement.dataset.motionChoice!=="reduced")frame=requestAnimationFrame(draw);
    }
    function restart(){cancelAnimationFrame(frame);last=0;if(visible)draw(performance.now());}
    const io=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;restart();});
    const mo=new MutationObserver(restart);
    mo.observe(document.documentElement,{attributes:true,attributeFilter:["data-motion-choice"]});
    io.observe(el);pref.addEventListener("change",restart);restart();
    return ()=>{cancelAnimationFrame(frame);io.disconnect();mo.disconnect();pref.removeEventListener("change",restart);};
  },[open,paused,light,group]);
  function wallpaper(){
    canvas.current?.toBlob(blob=>{if(blob)saveBrowserFile(blob,"tidal-hours-tank.png","image/png");});
  }
  return <section className={s.tank}>
    <div className={s.tools}>
      <div><h2>{zh?"口袋水族箱":"Pocket aquarium"}</h2>
        <p>{collected.length?(zh?"已放入 "+collected.length+" 种鱼，每种一尾。":"One of each species you’ve caught. Total "+collected.length+"."):(zh?"先看看四尾示范鱼。钓到第一尾后，这里就只展示你的渔获。":"Preview four fish. After your first catch, only your collection swims here.")}</p></div>
      <button aria-expanded={open} onClick={()=>toggle(!open)}>{open?(zh?"收起":"Close"):(zh?"打开水族箱":"Open aquarium")} {open?"−":"+"}</button>
    </div>
    {open&&<>
      <canvas width={1200} height={675} ref={canvas} aria-label={group.split(",").map(i=>school[Number(i)][zh?"zh":"en"]).join(" · ")}/>
      <div className={s.filters}>
        {lights.map((v,i)=><button key={i} aria-pressed={i===light} onClick={()=>change(i)}>{zh?v.zh:v.en}</button>)}
        <button className={s.motion} onClick={()=>stop(!paused)}>{paused?(zh?"继续游动":"Resume"):(zh?"暂停游动":"Pause swimming")}</button>
        <button onClick={wallpaper}>{zh?"保存壁纸":"Save wallpaper"} ↓ PNG</button>
      </div>
    </>}
  </section>;
}
