import Image from "next/image";
import Link from "next/link";
import {tideTitle,tideDescription,tidePath} from "@/lib/tideglass";
import {reelTitle,reelPath,films,opening,encode} from "@/lib/reel";
import {nightTitle,nightPath} from "@/lib/night-lines";
import type {Locale} from "@/lib/site";
import {Game} from "./game";
import s from "./tide.module.css";

export function TideEntry({locale,solo=false}:{locale:Locale;solo?:boolean}){
  const zh=locale==="zh",prefix=zh?"/zh":"";
  return <section className={s.showcase} aria-label={zh?"新作精选":"New releases"} id="tide-feature" data-solo={solo}>
    <Link className={s.feature} href={prefix+tidePath}>
      <Image src="/images/tideglass/0.webp" width={1200} height={630} alt="" unoptimized/>
      <div>
        <small>{zh?"原创游戏　/　四处水岸":"ORIGINAL GAME　/　FOUR SHORES"}</small>
        <h2>{tideTitle[locale]}</h2>
        <p>{tideDescription[locale]}</p>
        <b>{zh?"去灯塔湾抛竿":"Cast at Lantern Bay"} ↗</b>
      </div>
    </Link>
    {!solo&&<div className={s.more}>
      <div id="reel-feature">
        <Link href={prefix+reelPath}><Image src="/images/reel/0.webp" width={540} height={303} alt="" unoptimized/>
          <div><small>{zh?"互动作品集":"PLAYABLE PORTFOLIO"}</small><h2>{reelTitle[locale]} ↗</h2></div>
        </Link>
        <details><summary>{zh?"选一幕试玩":"Choose a scene"}</summary>
          {films.map((film,id)=><Link key={film.slug} href={prefix+reelPath+"#cut="+encode(opening(id),[])}>{film[locale][0]} ↗</Link>)}
        </details>
      </div>
      <div id="night-lines-feature">
        <Link href={prefix+nightPath}><Image src="/images/night-lines/3.webp" width={640} height={293} alt="" unoptimized/>
          <div><small>{zh?"四城声景":"FOUR CITY SCORES"}</small><h2>{nightTitle[locale]} ↗</h2></div>
        </Link>
      </div>
    </div>}
  </section>;
}

export function TidePage({locale}:{locale:Locale}){
  const zh=locale==="zh";
  return <article className={s.page}>
    <header className={s.head}>
      <div><Link href={(zh?"/zh":"")+"/gaming"}>← {zh?"游戏":"Gaming"}</Link>
        <h1>{tideTitle[locale]}</h1>
      </div>
      <p>{tideDescription[locale]}</p>
    </header>
    <Game locale={locale}/>
  </article>;
}
