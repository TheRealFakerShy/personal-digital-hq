"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type KeyboardEvent } from "react";
import {SharedBoard} from "./shared-board";
import Link from "next/link";
import { gameScore, layerGoal, newLayerGame, placeLayer } from "@/lib/layer-game";
import type { Locale } from "@/lib/site";

const reducedSnapshot=()=>matchMedia("(prefers-reduced-motion: reduce)").matches;
const subscribeReduced=(notify:()=>void)=>{const media=matchMedia("(prefers-reduced-motion: reduce)");media.addEventListener("change",notify);return()=>media.removeEventListener("change",notify);};

export function LayerGame({locale}:{locale:Locale}){
  const zh=locale==="zh",prefix=zh?"/zh":"";
  const [game,setGame]=useState(newLayerGame),[mode,setMode]=useState<"timing"|"planning">("planning"),[paused,setPaused]=useState(false),[x,setX]=useState(0),[best,setBest]=useState(0);
  const [sharedRun,setSharedRun]=useState<{game:string;mode:string;moves:number[]}|null>(null);
  const placements=useRef<number[]>([]),usedPlanning=useRef(false);
  const phase=useRef(0), board=useRef<HTMLDivElement>(null);
  const reduced=useSyncExternalStore(subscribeReduced,reducedSnapshot,()=>false);
  const top=game.layers.at(-1)!,height=game.layers.length-1,active=game.state==="playing",finished=game.state==="lost"||game.state==="won";
  useEffect(()=>{
    const preference=matchMedia("(prefers-reduced-motion: reduce)");
    const onPreference=()=>{if(preference.matches){setMode("planning");setPaused(true);}};
    const onVisibility=()=>{if(document.hidden)setPaused(true);};
    preference.addEventListener("change",onPreference);document.addEventListener("visibilitychange",onVisibility);
    return()=>{preference.removeEventListener("change",onPreference);document.removeEventListener("visibilitychange",onVisibility);};
  },[]);
  useEffect(()=>{
    if(!active||paused||mode!=="timing")return;
    let frame=0,previous=0;
    const tick=(time:number)=>{
      const dt=previous?Math.min(time-previous,50):0;previous=time;
      phase.current+=dt/1000*(.85+height*.09);
      setX((100-top.width)*(1-Math.cos(phase.current))/2);
      frame=requestAnimationFrame(tick);
    };
    frame=requestAnimationFrame(tick);return()=>cancelAnimationFrame(frame);
  },[active,paused,mode,height,top.width]);
  const start=()=>{setSharedRun(null);placements.current=[];usedPlanning.current=mode==="planning";setGame({...newLayerGame(),state:"playing"});phase.current=0;setX(0);setPaused(false);board.current?.focus({preventScroll:true});};
  const drop=()=>{
    if(!active||paused)return;
    placements.current.push(x);if(mode==="planning")usedPlanning.current=true;const result=placeLayer(game,x);setGame(result);
    if(result.state!=="playing"){setBest(value=>Math.max(value,gameScore(result)));setSharedRun({game:"tower",mode:usedPlanning.current?"planning":"timing",moves:[...placements.current]});}
    phase.current=0;setX(0);
  };
  const move=(delta:number)=>{if(active&&!paused&&mode==="planning")setX(value=>Math.max(0,Math.min(100-top.width,value+delta)));};
  const keyDown=(event:KeyboardEvent<HTMLDivElement>)=>{
    if(event.target!==event.currentTarget)return;
    if(event.key==="ArrowLeft"||event.key==="ArrowRight"){event.preventDefault();move((event.key==="ArrowLeft"?-1:1)*(event.shiftKey ? .25 : 1));}
    if(event.key===" "||event.key==="Enter"){event.preventDefault();if(!event.repeat)drop();}
    if(event.key.toLowerCase()==="p"&&active){event.preventDefault();setPaused(value=>!value);}
  };
  const changeMode=(next:"timing"|"planning")=>{
    setMode(next);if(active)setPaused(true);
    // Resume from the same visible position if the visitor changes to timing mode.
    phase.current=Math.acos(1-2*x/(100-top.width));
  };
  const status=game.state==="ready"?(zh?"准备好后开始。先试试慢慢调整，再挑战时机。":"Start when you are ready. Try planning first, then challenge your timing."):game.state==="won"?(zh?"八层完成！看看还留下了多少宽度。":"Eight layers complete. Look at the room you kept."):game.state==="lost"?(zh?"这一层没接住。换个时机，再来一局。":"That layer missed. Try a different moment on your next run."):paused?(zh?"已暂停。继续后才会移动或放置。":"Paused. Resume before moving or placing a layer."):game.last==="perfect"?(zh?"对得很准！这一层保留了全部宽度。":"Perfect alignment. This layer kept its full width."):game.last==="trimmed"?(zh?"这一层已放好，突出部分被削去。":"Layer placed. The overhang has been trimmed."):(zh?"左右调整位置，尽量对齐下面一层。":"Line up with the layer underneath.");
  return <article className="layer-game-page">
    <header className="layer-game-hero" data-motion-scene="hero"><Link href={`${prefix}/life`}>← {zh?"生活与随笔":"Life & Notes"}</Link><p className="eyebrow">LJL / ORIGINAL PLAY NO. 01</p><h1>{zh?<>再搭<br/><em>一层。</em></>:<>One More<br/><em>Layer.</em></>}</h1><p>{zh?"每一步，都在决定下一步还有多少余地。":"Each move decides how much room the next one gets."}</p><span>{zh?"八层挑战 · 键盘 / 触屏 · 两种玩法":"Eight layers · Keyboard / touch · Two ways to play"}</span></header>
    <section className="layer-game-console" aria-labelledby="layer-game-title">
      <div className="layer-controls"><h2 id="layer-game-title">{zh?"对齐，落下，再往上。":"Align. Place. Build again."}</h2><div className="layer-mode" aria-label={zh?"选择玩法":"Choose play mode"}><button aria-pressed={mode==="planning"} onClick={()=>changeMode("planning")}>{zh?"慢慢调整":"Planning"}</button><button aria-pressed={mode==="timing"} disabled={reduced} onClick={()=>changeMode("timing")}>{zh?"挑战时机":"Timing"}</button></div><p>{mode==="planning"?(zh?"没有倒计时。用按钮或方向键移动方块，准备好了再落下；按住 Shift 可微调。":"No clock. Move with the buttons or arrow keys, then place. Hold Shift for finer keyboard adjustments."):(zh?"方块会左右移动，看准时机落下。可以随时暂停。":"The layer moves from side to side. Pick your moment to place it. Pause whenever you like.")}</p>
      <dl className="layer-stats"><div><dt>{zh?"已搭层数":"Layers"}</dt><dd data-testid="layer-height">{height} / {layerGoal}</dd></div><div><dt>{zh?"剩余宽度":"Width kept"}</dt><dd>{Math.round(top.width/40*100)}%</dd></div><div><dt>{zh?"分数":"Score"}</dt><dd>{gameScore(game)}</dd></div><div><dt>{zh?"本次访问最佳":"Visit best"}</dt><dd>{best}</dd></div></dl>
      <p className="layer-status" role="status" aria-live="polite">{status}</p>
      <div className="layer-actions">{game.state==="ready"||finished?<button className="layer-primary" onClick={start}>{game.state==="ready"?(zh?"开始搭塔":"Start building"):(zh?"再来一局":"Play again")}</button>:<><button className="layer-primary" onClick={drop} disabled={paused}>{zh?"落下这一层":"Place layer"}<kbd>↵</kbd></button><button onClick={()=>setPaused(value=>!value)}>{paused?(zh?"继续":"Resume"):(zh?"暂停":"Pause")}</button></>}</div>
      <div className="layer-nudge"><button disabled={!active||paused||mode!=="planning"} onClick={()=>move(-1)} aria-label={zh?"向左移动一点":"Move left one unit"}>←</button><span>{zh?"方向键移动 · 空格 / 回车落下":"Arrow keys to move · Space / Enter to place"}</span><button disabled={!active||paused||mode!=="planning"} onClick={()=>move(1)} aria-label={zh?"向右移动一点":"Move right one unit"}>→</button></div>
      <details className="layer-rules"><summary>{zh?"规则与小提示":"Rules and tips"}</summary><p>{zh?"目标是搭好八层。上层只保留与下层重叠的部分；不足一个单位宽时，这一局结束。偏差不超过 0.6 单位算完美对齐，宽度完整保留。每层得 100 分，再按重叠比例奖励最多 25 分。":"Build eight layers. Only the overlap with the layer below survives; an overlap under one unit ends the run. Align within 0.6 units for a perfect placement that keeps the whole width. Each layer earns 100 points, plus up to 25 for precision."}</p><p>{zh?"键盘操作：先点选或 Tab 聚焦游戏画面；方向键移动，Shift + 方向键微调，空格或回车落下，P 暂停。切换玩法或离开标签页会暂停。":"Keyboard: focus the board first. Arrows move, Shift + arrows fine-tunes, Space or Enter places, and P pauses. Changing modes or leaving the tab pauses play."}</p><p>{zh?"开启系统的减少动态效果后，仅提供慢慢调整模式。":"With reduced motion enabled, only planning mode is offered."}</p></details></div>
      <div className="layer-board" ref={board} tabIndex={0} onKeyDown={keyDown} role="group" aria-label={zh?`搭塔画面，已完成 ${height} 层。方向键移动，回车落下。`:`Stacking board, ${height} layers complete. Arrow keys move, Enter places.`}>
        <svg viewBox="0 0 400 420" aria-hidden="true"><defs><pattern id="layer-grid" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M40 0H0V40" fill="none" className="layer-grid-line"/></pattern></defs><rect width="400" height="420" fill="url(#layer-grid)"/><path className="layer-horizon" d="M24 370H376M200 24V370"/><path className="layer-goal" d="M24 146H376"/><text x="25" y="137">08 / {zh?"目标":"TARGET"}</text>{game.layers.map((layer,i)=><g className="layer-placed" key={i}><rect x={layer.x*4} y={350-i*25} width={layer.width*4} height="21" rx="2" style={{opacity:.55+i*.05}}/><path d={`M${layer.x*4+4} ${354-i*25}h${Math.max(0,layer.width*4-8)}`}/></g>)}{active?<><rect className="layer-projection" x={x*4} y={350-(height+1)*25} width={top.width*4} height={(height+1)*25+21}/><rect className="layer-moving" x={x*4} y={350-(height+1)*25} width={top.width*4} height="21" rx="2"/></>:null}<text className="layer-board-signature" x="25" y="401">LJL / ONE MORE LAYER</text>{paused&&active?<g className="layer-paused"><rect x="106" y="186" width="188" height="48" rx="4"/><text x="200" y="216" textAnchor="middle">{zh?"已暂停":"PAUSED"}</text></g>:null}</svg>
        <span className="layer-board-caption">{finished?(game.state==="won"?(zh?"搭好了。下一局，留更多余地。":"Built. Keep more room next time."):(zh?"换个时机，再试一次。":"Another moment. Another try.")):(zh?"留一点宽度，给下一层。":"Leave a little room for the next layer.")}</span>
      </div>
    </section>
    <SharedBoard locale={locale} board={`tower_${sharedRun?.mode??mode}`} proof={sharedRun??undefined}/>
    <noscript><p className="layer-noscript">{zh?"小游戏需要启用 JavaScript。你仍然可以阅读玩法和下面的课堂札记。":"The game needs JavaScript. You can still read the rules and the classroom note below."}</p></noscript>
    <footer className="layer-game-story" data-motion-scene="section"><p className="eyebrow">{zh?"玩法背后的一件小事":"A small story behind the play"}</p><h2>{zh?"从课堂上那座塔说起。":"It began with a classroom tower."}</h2><p>{zh?"一次意面与鸡蛋的课堂挑战，我们选择 3A 方案，最后搭到 21 厘米。这是围绕对齐与余量另做的原创小游戏。回到真实的搭塔，早点测量、早点试，往往就能多留一点调整的空间。":"In a spaghetti-and-egg classroom challenge, our group chose option 3A and reached 21 cm. This original game explores alignment and room for error in a different way. Back with a real structure, measuring and testing earlier leaves more room to change it."}</p><Link className="journal-cta" href={`${prefix}/life/notes/one-centimetre-short`}>{zh?"阅读搭塔札记":"Read the classroom note"} ↗</Link></footer>
  </article>;
}
