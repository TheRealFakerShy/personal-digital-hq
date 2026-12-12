import Image from "next/image";
import Link from "next/link";
import type { Locale } from "@/lib/site";
import { finishPath, finishTitle, finishDescription, finishes, frameFor, encodeFinish } from "@/lib/finish-camera";
import { Desk } from "./desk";
import s from "./finish.module.css";

function Cover({locale,entry=false}:{locale:Locale;entry?:boolean}){
  const zh=locale==="zh",prefix=zh?"/zh":"";
  const Title=entry?"h2":"h1";
  return <div className={s.cover}>
    <Image src="/images/finish-camera/cover.webp" width={1080} height={720} unoptimized preload={!entry} alt={zh?"橙色 19 号车刚刚触及终点，另外两车紧随其后。":"Orange No. 19 touches the line with two cars close behind."}/>
    <div>
      <p className={s.kicker}>LJL / 019 · {zh?"模拟冲线":"SIMULATED FINISH"}</p>
      <Title>{finishTitle[locale]}</Title>
      <p>{finishDescription[locale]}</p>
      <div className={s.actions}>
        {entry?<Link href={prefix+finishPath} className={s.hot}>{zh?"回看最后几米":"Replay the finish"} ↗</Link>:<a className={s.hot} href="#finish-desk">{zh?"逐帧回看":"Scrub the finish"} ↓</a>}
        <a href={(entry?prefix+finishPath:"")+"#finish-calls"}>{zh?"五轮挑战":"Five calls"}</a>
      </div>
    </div>
  </div>;
}
export function FinishEntry({locale}:{locale:Locale}){
  return <section id="finish-camera-feature" className={s.entry}><Cover locale={locale} entry/></section>;
}

export function FinishPage({locale}:{locale:Locale}){
  const zh=locale==="zh",prefix=zh?"/zh":"";
  const readings=zh?[
    ["横着量，量到的是时间","俯视图里，三辆车在同一时刻向左开。终点图却只盯住终点这一条线，把每个时刻经过这里的窄条从左到右排好。想找最先到达的车，看哪个车鼻最靠左。"],
    ["同样长的车，为什么一辆更短？","这里的车长都设为 5 米。180 公里每小时等于每秒 50 米，整车通过一条线需要 100 毫秒。车速翻到原来的 1.8 倍，只要约 55.56 毫秒，图上的车身也就窄了。"],
    ["差三毫秒，到底差多远？","把黄线停在首车过线的一刻，再看另一辆车的速度。它还要以每秒 85 米的速度跑 0.003 秒，离线就是 0.255 米。换成首车的速度，就回答了另一个问题。"],
    ["读数相同就算打平吗？","假设每隔 10 毫秒检查一次。第 12 和第 15 毫秒到达的车，都在第 20 毫秒第一次被看到过线。把检查起点挪到第 3 毫秒，读数就变成了 13 和 23。车没动过，变的是观察时刻。"]
  ]:[
    ["Read across for time","The overhead view shows all three cars moving left at one instant. The strip watches just the finish line and lays those narrow slices side by side in time order. Look for the leftmost nose."],
    ["Why does one car look shorter?","Every car here measures five metres. At 180 km/h a car travels 50 metres per second and takes 100 ms to clear the line. At 1.8 times that speed it takes about 55.56 ms, so the body occupies less of the strip."],
    ["How far is three milliseconds?","Stop at the first arrival and look at the other car’s speed. It has 0.003 seconds left to travel at 85 metres per second. That leaves 0.255 metres to the line. Using the leader’s speed answers a different question."],
    ["Does a matching reading mean a tie?","Check every 10 ms. Cars arriving at 12 and 15 ms both register at 20 ms. Start the checks at 3 ms instead and the readings become 13 and 23. Only the clock has changed."]
  ];
  return <article className={s.page}>
    <Cover locale={locale}/>
    <Desk zh={zh}/>
    <section className={s.library}>
      <p className={s.kicker}>04 / {zh?"八组模拟":"EIGHT SIMULATIONS"}</p>
      <h2>{zh?"把同一条线，读八次。":"Eight ways to read the line."}</h2>
      <div className={s.grid}>{finishes.map((f,i)=><a key={i} href={prefix+finishPath+"?finish="+encodeURIComponent(encodeFinish(frameFor(f.race)))+"#finish-desk"}>
        <Image src={`/images/finish-camera/${i}.webp`} alt="" unoptimized width={756} height={336}/>
        <h3>0{i+1} · {f.title[locale]} ↗</h3><p>{f.hint[locale]}</p>
      </a>)}</div>
    </section>
    <section className={s.reading}>
      <div>
        <p className={s.kicker}>05 / {zh?"读图笔记":"READING THE STRIP"}</p>
        <h2>{zh?"冲线的那一刻，有多长？":"How long is a finish?"}</h2>
        <p>{zh?"三车各走一条直道，匀速行驶，以车鼻触线为准。终点图连续绘制，采样另算。所有场景均为虚构，采用本页自定的计时规则。":"Three separate lanes, constant speeds and a nose-first finish. The strip is continuous. Sampling runs separately. All races are fictional and use this desk’s own timing rules."}</p>
        <a href="/api/finish-camera.json">{zh?"查看八组原始数据与读数":"Get the eight races and readings"} · JSON ↗</a>
      </div>
      <div>{readings.map(([title,detail])=><div key={title}><h3>{title}</h3><p>{detail}</p></div>)}</div>
    </section>
    <nav className={s.links} aria-label={zh?"延伸阅读":"Keep exploring"}>
      <Link href={prefix+"/life/notes/after-the-line"}>{zh?"过线以后的那一帧":"The frame after the line"} ↗</Link>
      <Link href={prefix+"/life/notes/moving-the-clock"}>{zh?"把采样起点挪后三毫秒":"Moving the clock three milliseconds"} ↗</Link>
      <Link href={prefix+"/life/start-sequence"}>{zh?"起步时刻":"Start Sequence"} ↗</Link>
      <Link href={prefix+"/formula-1/race-film"}>{zh?"逐圈回放":"Race Film"} ↗</Link>
      <Link href={prefix+"/formula-1"}>{zh?"一级方程式":"Formula 1"} ↗</Link>
    </nav>
  </article>;
}
