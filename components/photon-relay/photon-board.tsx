"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import type { Locale } from "@/lib/site";
import type { PhotonBoard, PhotonTrace } from "@/lib/photon-relay";
import styles from "./photon.module.css";

export function PhotonBoardView({ board, mask, trace, locale, hint, playing, ready, onCell }: { board: PhotonBoard; mask: number; trace: PhotonTrace; locale: Locale; hint: number | null; playing: boolean; ready: boolean; onCell: (cell: number) => void }) {
  const zh = locale === "zh", [cursor, setCursor] = useState(board.pieces[0]?.at ?? 0), buttons = useRef<(HTMLButtonElement | null)[]>([]);
  function keyboard(event: KeyboardEvent<HTMLButtonElement>, at: number) {
    const x = at % 8, y = Math.floor(at / 8), step: Record<string, number> = { ArrowLeft: x ? -1 : 0, ArrowRight: x < 7 ? 1 : 0, ArrowUp: y ? -8 : 0, ArrowDown: y < 7 ? 8 : 0 };
    if (event.key in step) { event.preventDefault(); buttons.current[at + step[event.key]]?.focus(); }
    else if (event.key === "Home") { event.preventDefault(); buttons.current[y * 8]?.focus(); }
    else if (event.key === "End") { event.preventDefault(); buttons.current[y * 8 + 7]?.focus(); }
  }
  return <div className={`${styles.board} ${playing ? styles.playing : ""}`} role="group" aria-label={zh ? "光子棋盘" : "Photon board"} aria-describedby="photon-keyboard">
    <svg viewBox="0 0 640 640" className={styles.beams} aria-hidden="true"><defs><radialGradient id="photon-bg"><stop stopColor="#233352"/><stop offset="1" stopColor="#0d1427"/></radialGradient></defs><rect width="640" height="640" fill="url(#photon-bg)"/>
      <g fill="none" stroke="#f5c27f" strokeWidth="17" opacity=".15" strokeLinecap="round">{trace.segments.map((s, i) => <path key={i} d={`M${s.a[0] * 80},${s.a[1] * 80}L${s.b[0] * 80},${s.b[1] * 80}`}/>)}</g>
      <g fill="none" stroke="#ffe3af" strokeWidth="4" strokeLinecap="round" className={styles.travel}>{trace.segments.map((s, i) => <path key={i} d={`M${s.a[0] * 80},${s.a[1] * 80}L${s.b[0] * 80},${s.b[1] * 80}`}/>)}</g>
    </svg><div className={styles.cells}>{Array.from({ length: 64 }, (_, at) => {
      const index = board.pieces.findIndex(p => p.at === at), piece = board.pieces[index], source = board.sources.find(s => s.at === at), target = board.targets.indexOf(at), wall = board.walls.includes(at), lit = trace.lit.includes(at), bit = mask >> index & 1;
      const kind = piece ? `${zh ? (piece.split ? "分束片" : "反射镜") : (piece.split ? "splitter" : "mirror")} ${index + 1}, ${bit ? "\\" : "/"}` : source ? `${zh ? "光源" : "source"}, ${(zh ? ["向上", "向右", "向下", "向左"] : ["up", "right", "down", "left"])[source.dir]}` : target >= 0 ? `${zh ? "目标" : "target"} ${String.fromCharCode(65 + target)}, ${zh ? (lit ? "已亮起" : "未亮起") : (lit ? "lit" : "dark")}` : wall ? (zh ? "阻挡格" : "blocker") : (zh ? "空格" : "empty");
      const label = zh ? `第 ${Math.floor(at / 8) + 1} 行，第 ${at % 8 + 1} 列，${kind}` : `Row ${Math.floor(at / 8) + 1}, column ${at % 8 + 1}, ${kind}`;
      return <button key={at} ref={el => { buttons.current[at] = el; }} tabIndex={at === cursor ? 0 : -1} aria-label={label} title={label} disabled={!ready} data-cell={at} data-piece={index >= 0 ? index : undefined} className={`${styles.cell} ${hint === index && index >= 0 ? styles.hinted : ""}`} onFocus={() => setCursor(at)} onKeyDown={event => keyboard(event, at)} onClick={() => onCell(at)}>
        {piece && <><small>{index + 1}</small><svg viewBox="0 0 80 80" aria-hidden="true"><circle cx="40" cy="40" r="28" fill="#17233b" stroke={piece.split ? "#c3a6ef" : "#93d9e0"} strokeWidth="1.5"/><path d={bit ? "M22,22L58,58" : "M22,58L58,22"} fill="none" stroke={piece.split ? "#c3a6ef" : "#93d9e0"} strokeWidth={piece.split ? 4 : 7} strokeDasharray={piece.split ? "5 4" : undefined}/></svg></>}
        {source && <svg viewBox="0 0 80 80" aria-hidden="true"><g transform={`translate(40 40) rotate(${source.dir * 90})`}><circle r="24" fill="#f5c27f"/><path d="M0,-15L-10,7H10Z" fill="#382915"/></g></svg>}
        {target >= 0 && <svg viewBox="0 0 80 80" aria-hidden="true"><circle cx="40" cy="40" r="24" fill={lit ? "#9aefbc" : "#18243c"} stroke="#9aefbc" strokeWidth="2"/><text x="40" y="48" textAnchor="middle" fill={lit ? "#12352b" : "#9aefbc"} fontSize="23" fontFamily="system-ui,sans-serif">{String.fromCharCode(65 + target)}</text></svg>}
        {wall && <span className={styles.blocker} aria-hidden="true"/>}
      </button>;
    })}</div>
  </div>;
}
