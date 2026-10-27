"use client";
import {PieceDetails} from "./piece-details";
import {PiecePractice} from "./piece-practice";
import {PieceStudy} from "./piece-study";
import {useEffect,useRef,useState,type KeyboardEvent} from "react";
import Link from "next/link";
import {ScreenshotViewer} from "@/components/work/screenshot-viewer";
import {useHydrated} from "@/lib/use-hydrated";
import {exhibitionPieces,exhibitionRooms,roomCopy,exhibitionDefault,exhibitionPiece,chooseExhibitionPiece,stepExhibition,exhibitionSequence,exhibitionHash,parseExhibitionHash,comparisonQuestion,type ExhibitionState,type ExhibitionRoom,type ExhibitionPiece} from "@/lib/exhibition";
import {siteUrl,type Locale} from "@/lib/site";
function PieceImage({piece,locale}:{piece:ExhibitionPiece;locale:Locale}){const zh=locale==="zh";return <div className="exhibit-original" data-room={piece.room}><ScreenshotViewer src={piece.src} width={piece.width} height={piece.height} alt={piece[locale].alt} label={zh?"细看原图":"Inspect the original"} closeLabel={zh?"关闭原图":"Close original"} originalLabel={zh?"单独打开图像":"Open image separately"} priority={false}/></div>;}
function PieceNote({piece,locale,full=true}:{piece:ExhibitionPiece;locale:Locale;full?:boolean}){const zh=locale==="zh",c=piece[locale];return <div className="exhibit-note"><p className="eyebrow">{c.label} / {roomCopy[piece.room][locale][0]}</p><h3>{c.title}</h3>{(full?c.paragraphs:c.paragraphs.slice(0,1)).map(p=><p key={p}>{p}</p>)}<blockquote>{c.look}</blockquote><PieceStudy id={piece.id} locale={locale}/><PiecePractice id={piece.id} locale={locale}/><p className="exhibit-source">{c.source}</p><Link className="exhibit-case-link" href={`${zh?"/zh":""}${piece.path}`}>{zh?"回到原作与完整案例":"Read the original context and case"} ↗</Link></div>;}
export function ExhibitionWorkbench({locale}:{locale:Locale}){
 const zh=locale==="zh",ready=useHydrated(),[state,setState]=useState<ExhibitionState>(exhibitionDefault),[room,setRoom]=useState<ExhibitionRoom|"all">("all"),[message,setMessage]=useState(""),[fallback,setFallback]=useState(""),rail=useRef<HTMLDivElement>(null),shareRequest=useRef(0);
 const active=exhibitionPiece(state.piece)!,pair=exhibitionPiece(state.pair)!,sequence=exhibitionSequence(room),position=sequence.findIndex(p=>p.id===active.id),question=comparisonQuestion(active.room,pair.room,locale);
 useEffect(()=>{
  let frame=0;
  function restore(raw:string=location.hash){
   shareRequest.current++;cancelAnimationFrame(frame);
   frame=requestAnimationFrame(()=>{
    const next=raw===""?exhibitionDefault():parseExhibitionHash(raw);if(!next)return;
    setState(next);setRoom("all");setMessage("");setFallback("");
    if(next.detail)frame=requestAnimationFrame(()=>{
     const target=document.getElementById("detail-"+next.piece);
     if(target instanceof HTMLDetailsElement){target.open=true;target.scrollIntoView({behavior:"instant",block:"start"});target.querySelector<HTMLElement>("summary")?.focus({preventScroll:true});}
    });
   });
  }
  function invalidateShare(){shareRequest.current++;}
  function navigate(){restore();}
  function clicked(event:MouseEvent){
   if(event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey||!(event.target instanceof Element))return;
   const link=event.target.closest("a[href]");if(!(link instanceof HTMLAnchorElement))return;
   const url=new URL(link.href);
   if(url.origin===location.origin&&url.pathname.replace(/\/$/,"")===location.pathname.replace(/\/$/,""))restore(url.hash);
  }
  restore();window.addEventListener("hashchange",navigate);window.addEventListener("popstate",navigate);document.addEventListener("click",clicked,true);
  return()=>{invalidateShare();cancelAnimationFrame(frame);window.removeEventListener("hashchange",navigate);window.removeEventListener("popstate",navigate);document.removeEventListener("click",clicked,true);};
 },[]);
 function changeState(next:ExhibitionState){shareRequest.current++;setState(next);if(location.hash!==exhibitionHash(next))history.pushState(history.state,"",exhibitionHash(next));setMessage("");setFallback("");}
 function choose(id:string){changeState(chooseExhibitionPiece(state,id));}
 function changeRoom(id:ExhibitionRoom|"all"){setRoom(id);if(id!=="all"&&active.room!==id)choose(exhibitionSequence(id)[0].id);}
 function travel(direction:number){changeState(stepExhibition(state,room,direction));}
 function key(event:KeyboardEvent<HTMLDivElement>){if(event.altKey||event.ctrlKey||event.metaKey||event.nativeEvent.isComposing||!(event.target instanceof HTMLButtonElement))return;const direction=event.key==="ArrowRight"?1:event.key==="ArrowLeft"?-1:0;let next:string|undefined;if(direction)next=stepExhibition(state,room,direction).piece;else if(event.key==="Home")next=sequence[0].id;else if(event.key==="End")next=sequence.at(-1)!.id;if(next){event.preventDefault();choose(next);rail.current?.querySelector<HTMLButtonElement>(`[data-piece="${next}"]`)?.focus({preventScroll:true});}}
 async function share(){const current=++shareRequest.current,url=`${siteUrl}${zh?"/zh":""}/exhibition${exhibitionHash(state)}`;setFallback(url);setMessage(zh?"可选中下方链接复制，打开后会恢复当前展陈。":"Select and copy the link below. It restores the current exhibition view.");try{if(!navigator.clipboard?.writeText)throw Error("clipboard");await navigator.clipboard.writeText(url);if(current!==shareRequest.current)return;setMessage(zh?"当前作品与对照设置的链接已复制。":"The current piece and comparison settings link is copied.");setFallback("");}catch{if(current!==shareRequest.current)return;setFallback(url);setMessage(zh?"可选中下方链接复制，打开后会恢复当前展陈。":"Select and copy the link below. It restores the current exhibition view.");}}
 return <section className="exhibition-workbench" id="exhibition-workbench" aria-labelledby="exhibition-stage-title" data-enhanced={ready||undefined}>
 <header className="exhibition-toolbar"><div><p className="eyebrow">{zh?"选一个展区，或沿着九件作品慢慢看。":"CHOOSE A ROOM, OR FOLLOW ALL NINE PIECES."}</p><h2 id="exhibition-stage-title">{zh?"原作，在这里展开。":"The originals, opened up."}</h2></div><div className="exhibition-views" role="group" aria-label={zh?"展陈方式":"Exhibition view"}>{(["single","compare"] as const).map(view=><button type="button" disabled={!ready} key={view} aria-pressed={state.view===view} onClick={()=>changeState({piece:state.piece,pair:state.pair,view,...(view==="single"&&state.detail?{detail:state.detail}:{})})}><span aria-hidden="true">{view==="single"?"▣":"▥"}</span>{view==="single"?(zh?"单件细看":"One piece"):(zh?"双图对照":"Side by side")}</button>)}</div></header>
 <div className="exhibition-room-nav" role="group" aria-label={zh?"选择展区":"Choose a room"}>{(["all",...exhibitionRooms] as const).map((id,i)=><button type="button" key={id} disabled={!ready} aria-pressed={room===id} onClick={()=>changeRoom(id)}><span>{i===0?"00":`0${i}`}</span>{id==="all"?(zh?"全部作品":"All pieces"):roomCopy[id][locale][0]}<small>{id==="all"?exhibitionPieces.length:exhibitionSequence(id).length}</small></button>)}</div>
 <noscript><p className="exhibition-nojs">{zh?"九件作品和导读都在下方。可逐项展开、查看原图与案例；切换展区、双图对照和分享设置需要 JavaScript。":"All nine pieces and their commentary are below. Open each native disclosure to inspect the image and source case. Room filters, side-by-side comparisons and settings links use JavaScript."}</p></noscript>
 <div className="exhibition-selection"><p role="status">{zh?`${position+1} / ${sequence.length} · ${active[locale].title}`:`${position+1} / ${sequence.length} · ${active[locale].title}`}</p><div><button type="button" disabled={!ready} onClick={()=>travel(-1)} aria-label={zh?"上一件作品":"Previous piece"}>←</button><button type="button" disabled={!ready} onClick={()=>travel(1)} aria-label={zh?"下一件作品":"Next piece"}>→</button></div></div>
 <div className="exhibition-stage" data-view={state.view}>{exhibitionPieces.map(piece=><details className="exhibit-piece" id={`piece-${piece.id}`} key={piece.id} hidden={ready&&(state.view!=="single"||piece.id!==active.id)} open={ready?true:piece.id===exhibitionDefault().piece}><summary><span>{piece[locale].label}</span><strong>{piece[locale].title}</strong><b aria-hidden="true">＋</b></summary><div className="exhibit-spread" key={piece.id}><PieceImage piece={piece} locale={locale}/><PieceNote piece={piece} locale={locale}/></div><PieceDetails piece={piece} locale={locale} state={state} onChoose={id=>changeState({...chooseExhibitionPiece(state,piece.id),view:"single",detail:id})}/></details>)}</div>
 <section className="exhibition-comparison" hidden={!ready||state.view!=="compare"} aria-label={zh?"两件作品对照":"Two-piece comparison"}><header><label>{zh?"另一幅，想看什么？":"Which piece would you put beside it?"}<select disabled={!ready} value={state.pair} onChange={e=>changeState({...state,pair:e.target.value})}>{exhibitionPieces.filter(p=>p.id!==active.id).map(p=><option key={p.id} value={p.id}>{p[locale].title}</option>)}</select></label><p>{zh?"左图随作品栏切换，右图在这里选择。每幅图都可以单独放大。":"Choose the left image from the piece rail and the right image here. Each original can be enlarged separately."}</p></header><div className="exhibit-pair" key={`${active.id}-${pair.id}`}>{[active,pair].map((piece,i)=><figure key={piece.id}><figcaption className="exhibit-pair-label">{i===0?"A":"B"} / {roomCopy[piece.room][locale][0]}</figcaption><PieceImage piece={piece} locale={locale}/><PieceNote piece={piece} locale={locale} full={false}/></figure>)}</div><aside className="exhibit-pair-question"><p className="eyebrow">{zh?"并排之后，再问一句":"A QUESTION BETWEEN THE TWO"}</p><h3>{question[0]}</h3><p>{question[1]}</p></aside></section>
 <div className="exhibition-piece-rail" ref={rail} onKeyDown={key} role="group" aria-label={zh?"选择作品，可用左右方向键切换":"Choose a piece; use left and right arrow keys to move"}>{sequence.map(piece=><button type="button" key={piece.id} disabled={!ready} data-piece={piece.id} aria-pressed={state.piece===piece.id} onClick={()=>choose(piece.id)}><span className="exhibit-piece-number">{String(exhibitionPieces.indexOf(piece)+1).padStart(2,"0")}</span><span><small>{roomCopy[piece.room][locale][0]}</small><strong>{piece[locale].title}</strong></span><b aria-hidden="true">↗</b></button>)}</div>
 <footer className="exhibition-actions"><p>{zh?"留住一个画面，也留住你正在比较的两幅图。分享链接可以恢复作品与展陈方式。":"Keep a piece in view, or keep the pair you are comparing. A settings link restores the pieces and exhibition view."}</p><div><button type="button" disabled={!ready} onClick={()=>void share()}>{zh?"分享当前展陈":"Share this view"} ↗</button><button type="button" disabled={!ready} onClick={()=>window.print()}>{zh?"打印当前展陈":"Print this view"}</button></div><p role="status">{message}</p>{fallback?<label>{zh?"当前展陈链接":"Current exhibition link"}<textarea readOnly value={fallback} onFocus={e=>e.currentTarget.select()}/></label>:null}</footer>
 </section>;
}
