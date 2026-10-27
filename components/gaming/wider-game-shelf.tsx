import Link from "next/link";
import { gameShelf } from "@/lib/game-shelf";
import type { Locale } from "@/lib/site";

function ShelfMark({type}:{type:"race"|"city"|"sport"}) {
  return <svg viewBox="0 0 160 100" fill="none" aria-hidden="true">
    {type==="race"?<><path d="M22 70C22 35 44 20 78 20H120C147 20 147 47 123 47H68C47 47 43 80 68 80H138"/><path d="M83 14V32M78 14V32M88 14V32"/><circle cx="48" cy="55" r="4"/></>:type==="city"?<><path d="M18 82H144M29 82V44H54V82M64 82V22H92V82M103 82V37H130V82M78 22V10M112 37V27"/><path d="M36 54H47M36 64H47M72 35H84M72 47H84M72 59H84M111 48H122M111 60H122"/></>:<><rect x="24" y="16" width="112" height="68" rx="3"/><path d="M80 16V84M24 35H40V65H24M136 35H120V65H136"/><circle cx="80" cy="50" r="18"/></>}
  </svg>;
}

export function WiderGameShelf({locale}:{locale:Locale}) {
  const zh=locale==="zh",prefix=zh?"/zh":"";
  return <details className="wider-games" open>
    <summary><span className="eyebrow">{zh?"游戏架 / 换一种节奏":"THE WIDER SHELF / ANOTHER RHYTHM"}</span><strong>{zh?"跑一圈，逛一座城，再来一场。":"A lap. A city. Another match."}</strong><span className="wider-games-cue" aria-hidden="true">＋</span></summary>
    <div className="wider-games-body"><p className="wider-games-intro">{zh?"F1 25、夜之城、洛圣都，还有以前经常玩的足球与篮球。它们也和 FF14 一起，组成了我的游戏经历。":"F1 25, Night City, Los Santos, and the football and basketball games I played often earlier on. They belong beside FFXIV in my gaming story."}</p>
      <div className="wider-games-grid">{gameShelf.map((game,i)=>{const c=game[locale];return <article key={game.id} id={"shelf-"+game.id}><div className="wider-game-mark"><span>{String(i+1).padStart(2,"0")}</span><ShelfMark type={game.type}/></div><p className="eyebrow">{c.label}</p><h3>{c.title}</h3><p>{c.body}</p><p>{c.detail}</p><Link href={prefix+c.href}>{c.link} ↗</Link></article>;})}</div>
    </div>
  </details>;
}
