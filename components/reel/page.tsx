import Image from "next/image";
import Link from "next/link";
import { reelDescription, reelPath, reelTitle, doubleBills, films, opening, evaluate, encode } from "@/lib/reel";
import type { Locale } from "@/lib/site";
import { Player } from "./player";
import s from "./reel.module.css";

export function ReelEntry({locale}:{locale:Locale}){
  const zh=locale==="zh",url=(zh?"/zh":"")+reelPath;
  return <section className={s.entry} id="reel-feature">
    <Link href={url} className={s.poster}>
      <Image src="/images/reel/0.webp" alt="" width={1200} height={673} unoptimized/>
      <div>
        <small>01 — 06　/　{zh?"互动作品集":"PLAYABLE PORTFOLIO"}</small>
        <h2>{reelTitle[locale]}</h2><p>{reelDescription[locale]}</p>
        <b>{zh?"从早高峰开始":"Start at the café"} ↗</b>
      </div>
    </Link>
    <div className={s.strip}>{films.slice(1).map((f,i)=><Link key={f.slug} href={url+"#cut="+encode(opening(i+1),[])}>
      <Image src={"/images/reel/"+(i+1)+".webp"} width={540} height={303} alt="" unoptimized/>
      <span>{f[locale][0]}</span>
    </Link>)}</div>
  </section>;
}

export function ReelPage({locale}:{locale:Locale}){
  const zh=locale==="zh",prefix=zh?"/zh":"";
  return <article className={s.page}>
    <header className={s.head}>
      <div><Link href={prefix+"/work"}>← {zh?"工作与学习":"Work & Study"}</Link><h1>{reelTitle[locale]}</h1></div>
      <p>{reelDescription[locale]}</p>
    </header>
    <Player locale={locale}/>
    <noscript><p>{zh?"开启 JavaScript 可以调参数和制作选集。下面是六个场景的初始结果。":"Enable JavaScript to change settings and make a reel. Read all six opening results below."}</p></noscript>
    <section className={s.pairs} aria-labelledby="double-bills">
      <h2 id="double-bills">{zh?"两幕连看":"Double bills"}</h2>
      {doubleBills.map(pair=>{
        const [head,first,second]=pair[locale];
        return <div className={s.pair} key={pair.ids[0]}>
          <div>
            <small>{pair.ids.map(i=>films[i][locale][0]).join("　×　")}</small>
            <h3>{head}</h3>
            <a href={prefix+reelPath+"#cut="+encode(pair.cuts[0],pair.cuts)} target="_blank" rel="noopener">
              {zh?"新窗口打开四组对照数据":"Open four takes in a new tab"} ↗
            </a>
          </div>
          <div><p>{first}</p><p>{second}</p></div>
        </div>;
      })}
    </section>
    <section className={s.gallery}>
      <div className={s.line}><h2>{zh?"六幕短片":"Scene notes"}</h2><a href="/api/reel.json">{zh?"情境与参数":"Scenes and settings"} ↓ JSON</a></div>
      <div className={s.cards}>{films.map((f,i)=>{
        const t=f[locale],r=evaluate(opening(i),locale);
        return <article key={f.slug}>
          <Image src={"/images/reel/"+i+".webp"} width={540} height={303} alt="" unoptimized/>
          <small>0{i+1}　/　{t[0]}</small>
          <h3>{t[1]}</h3><p>{t[2]}</p>
          <p>{f.a[locale]}　{f.a.start}<br/>{f.b[locale]}　{f.b.start}</p>
          <strong>{r.label} · {r.value}</strong>
          <p>{t[5]}</p>
          <div className={s.line}>
            <a data-cut="" href={"#cut="+encode(opening(i),[])}>{zh?"试一试":"Try it"} ↑</a>
            <Link href={prefix+f.path}>{t[6]} ↗</Link>
          </div>
        </article>;
      })}</div>
    </section>
  </article>;
}
