import Image from "next/image";
import Link from "next/link";
import type { Locale } from "@/lib/site";
import { nightDescription, nightPath, nightTitle, windows, sceneFor, ticket } from "@/lib/night-lines";
import { NightWindow } from "./window";
import s from "./night.module.css";

export function NightEntry({locale}:{locale:Locale}){
  const zh=locale==="zh";
  return <section className={s.entry} id="night-lines-feature" aria-labelledby="night-lines-title">
    <Image src="/images/night-lines/3.webp" alt="" width={1440} height={660} unoptimized/>
    <div>
      <span>04 / {zh?"城市":"CITIES"}　 12 / {zh?"窗边短笺":"WINDOW NOTES"}</span>
      <h2 id="night-lines-title">{nightTitle[locale]}</h2>
      <p>{nightDescription[locale]}</p>
      <Link href={(zh?"/zh":"")+nightPath}>{zh?"选一张车票":"Choose a ticket"} ↗</Link>
    </div>
  </section>;
}

export function NightPage({locale}:{locale:Locale}){
  const zh=locale==="zh",prefix=zh?"/zh":"";
  return <article className={s.page}>
    <header className={s.head}>
      <div><Link href={prefix+"/life"}>← {zh?"生活与随笔":"Life & Notes"}</Link><h1>{nightTitle[locale]}</h1></div>
      <p>{zh?"北京是起点。布卢明顿、伊萨卡和新加坡，是读书时住过的城市。这趟虚构的列车把它们连在一起。":"Beijing is home. Bloomington, Ithaca and Singapore were stops along my education. This imaginary train puts them on one line."}</p>
    </header>
    <NightWindow locale={locale}/>
    <noscript><p>{zh?"启用 JavaScript 可以让列车开动、播放配乐和制作明信片。也可以直接读下面的十二封短笺。":"Enable JavaScript for motion, sound and postcards. All twelve notes are available below."}</p></noscript>
    <section className={s.book} aria-labelledby="night-stops">
      <header><h2 id="night-stops">{zh?"窗边短笺":"Window notes"}</h2><a href="/api/night-lines.json">{zh?"站点与乐谱":"Stops and scores"} ↓ JSON</a></header>
      <div className={s.destinations}>
        {windows.map((line,city)=><section key={line.id}>
          <Image src={"/images/night-lines/"+city+".webp"} alt="" width={640} height={293} unoptimized/>
          <h3><small>0{city+1}</small>{line.name[locale]}</h3>
          {line.stops.map((stop,i)=><div key={stop[4]}>
            <h4>{stop[zh?0:1]}</h4><p>{stop[zh?2:3]}</p>
            <div><a data-ride="" href={"#ride="+ticket(sceneFor(city,i))}>{zh?"看窗景":"View scene"} ↑</a>
            <Link href={prefix+stop[4]}>{zh?"延伸阅读":"Go further"} ↗</Link></div>
          </div>)}
        </section>)}
      </div>
    </section>
  </article>;
}
