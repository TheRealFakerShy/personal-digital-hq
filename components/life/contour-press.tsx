"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState, useSyncExternalStore, ViewTransition } from "react";
import { LanguageLink } from "@/components/language-preference";
import { saveBrowserFile } from "@/lib/browser-download";
import { terrainWash, printMap, printPoster, posterCaption } from "@/lib/contour-render";
import { contourApi, contourPath, contourSpacing, inks, posterSize, terrainStudies, type Ink } from "@/lib/contour-studies";
import { buildDrawing, buildField, coastOffset, contourDocument, contourLimits, contourQuery, readContour, readContourDocument, surveyPoint, terrainExtent, type Point, type TerrainDrawing, type TerrainRecipe } from "@/lib/contour-terrain";
import type { Locale } from "@/lib/site";
import { useHydrated } from "@/lib/use-hydrated";
import s from "./contour-press.module.css";

const eventName = "contour-press-change";
const readSearch = () => location.search;
const staticSearch = () => "";
const inkNames = Object.keys(inks) as Ink[];

function subscribe(notify: () => void) {
  window.addEventListener("popstate", notify);
  window.addEventListener(eventName, notify);
  return () => {
    window.removeEventListener("popstate", notify);
    window.removeEventListener(eventName, notify);
  };
}

function setRecipe(recipe: TerrainRecipe, enter = false) {
  const query = contourQuery(recipe);
  if (enter) history.pushState(null, "", query);
  else history.replaceState(null, "", query + location.hash);
  dispatchEvent(new Event(eventName));
}

export function ContourPress({ locale }: { locale: Locale }) {
  const zh = locale === "zh";
  const prefix = zh ? "/zh" : "";
  const ready = useHydrated();
  const search = useSyncExternalStore(subscribe, readSearch, staticSearch);
  const recipe = useMemo(() => readContour(search), [search]);
  return <article className={s.page}>
    <header className={s.hero}><div className={`${s.wrap} ${s.heroGrid}`} data-motion-scene="hero">
      <div>
      <nav className={s.actions} aria-label={zh ? "页面导航" : "Page navigation"}>
        <Link href={prefix + "/life"}>{zh ? "生活" : "Life"}</Link>
        <LanguageLink href={(zh ? "" : "/zh") + contourPath + contourQuery(recipe) + "#contour-desk"} zh={zh} />
      </nav>
      <h1>{zh ? "等高线印刷室" : "Contour Press"}</h1>
      <p>{zh ? "抬高水位，看陆地断成群岛。改地势、换油墨，再把你画出来的地形印成一张海报。"
        : "Raise the waterline and watch the land split into islands. Shape the relief, change the ink, then print the landscape you made."}</p>
      </div>
      <ViewTransition name="featured-contour-print" default="none" share={{ default: "none", "contour-print": "contour-shared" }}>
        <div className={s.heroPrint}><Image src="/contour/tidal-fold.webp" alt="" width={480} height={346} unoptimized /></div>
      </ViewTransition>
    </div></header>
    <div className={s.wrap}>
      <nav className={s.folio} aria-label={zh ? "地形图册" : "Terrain folio"}>
        {terrainStudies.map(study => <a key={study.id} href={prefix + contourPath + "?study=" + study.id + "#contour-desk"}
          aria-current={study.id === recipe.study.id ? "true" : undefined} onClick={event => {
            if (!ready || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
            event.preventDefault();
            if (study.id !== recipe.study.id) setRecipe(readContour("?study=" + study.id), true);
          }}>
          <Image src={`/contour/${study.id}.webp`} alt="" width={480} height={346} unoptimized />
          <span>{study.name[locale]}</span>
        </a>)}
      </nav>
      <ContourDesk key={recipe.study.id} recipe={recipe} ready={ready} locale={locale} />
      <nav className={s.actions} aria-label={zh ? "相关创作工具" : "Related studios"}>
        <Link href={prefix + "/life/edition-atelier"}>{zh ? "画册装帧工作室" : "Edition Atelier"}</Link>
        <Link href={prefix + "/life/orbit-studio"}>{zh ? "轨迹绘图室" : "Orbit Studio"}</Link>
        <a href={contourApi}>{zh ? "原始地形与油墨 JSON" : "Terrain and ink dataset"}</a>
      </nav>
    </div>
  </article>;
}

function ContourDesk({ recipe, locale, ready }: { recipe: TerrainRecipe; locale: Locale; ready: boolean }) {
  const zh = locale === "zh";
  const { study, seed, relief, water, spacing, comparison, ink } = recipe;
  const palette = inks[ink];
  const field = useMemo(() => buildField(study, seed, relief), [study, seed, relief]);
  const drawing = useMemo(() => buildDrawing(field, water, spacing, comparison), [field, water, spacing, comparison]);
  const [trace, setTrace] = useState<number | null>(null);
  const [playing, setPlaying] = useState(false);
  const [share, setShare] = useState(false);
  const [text, setText] = useState("");
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const visible = Math.min(drawing.contours.length, trace ?? drawing.contours.length);
  const tracing = playing && visible < drawing.contours.length;
  useEffect(() => {
    if (!tracing) return;
    const timer = window.setInterval(() => setTrace(value => Math.min(drawing.contours.length, (value ?? 0) + 1)), 155);
    return () => clearInterval(timer);
  }, [drawing.contours.length, tracing]);

  const update = (values: Partial<TerrainRecipe>) => {
    setPlaying(false);
    setTrace(null);
    setStatus("");
    setRecipe({ ...recipe, ...values });
  };
  const percent = (value: number) => (value * 100).toFixed(1) + "%";
  const recipeJson = () => JSON.stringify(contourDocument(recipe), null, 2);
  async function downloadPoster() {
    setBusy(true);
    setStatus("");
    try {
      const blob = await printPoster(recipe, drawing, study.name[locale], posterCaption(recipe, zh));
      if (!blob) throw new Error("png");
      saveBrowserFile(blob, `contour-${study.id}-${recipe.seed}.png`, "image/png");
      setStatus(zh ? "海报已生成。" : "Poster generated.");
    } catch {
      setStatus(zh ? "海报生成失败，可以导出配方后重试。" : "Poster export failed. Save the recipe to try again.");
    } finally {
      setBusy(false);
    }
  }
  return <section id="contour-desk" className={s.desk} aria-labelledby="contour-title">
    <header><h2 id="contour-title">{study.name[locale]}</h2><p>{study.prompt[locale]}</p></header>
    <div className={s.main}>
      <section aria-label={zh ? "地形预览" : "Terrain preview"} className={s.preview} style={{ background: palette.paper, color: palette.type }}>
        <TerrainCanvas drawing={drawing} ink={ink} visible={visible} ready={ready} studyId={study.id} locale={locale} />
        <div className={s.cover}>
          <div><strong>{percent(drawing.cover.land)}</strong><span>{zh ? "陆地面积占比" : "Land cover"}</span></div>
          <div><strong>{drawing.cover.masses}</strong><span>{zh ? "片连通陆地" : "Connected land masses"}</span></div>
          <div><strong>{Math.round(field.highest)} m</strong><span>{zh ? "最高点" : "Highest point"}</span></div>
        </div>
        {drawing.alternate && <p className={s.compare}>
          <i style={{ background: palette.future }} />
          {zh ? `水位再涨 ${coastOffset} m` : `At +${coastOffset} m`} · {percent(drawing.alternate.cover.land)} {zh ? "陆地" : "land"}
          {" · "}{drawing.alternate.cover.masses} {zh ? "片连通陆地" : "land masses"}
        </p>}
      </section>
      <div className={s.sidebar}>
        <fieldset className={s.controls} disabled={!ready}>
          <legend>{zh ? "制版参数" : "Print settings"}</legend>
          <label>{zh ? "水位" : "Waterline"}<output>{water} m</output>
            <input type="range" aria-label={zh ? "水位" : "Waterline"} min={contourLimits.water[0]} max={contourLimits.water[1]} value={water} aria-valuetext={`${water} m`}
              onChange={event => update({ water: Number(event.target.value) })} />
          </label>
          <label>{zh ? "地势起伏" : "Relief"}<output>{relief}%</output>
            <input type="range" aria-label={zh ? "地势起伏" : "Relief"} min={contourLimits.relief[0]} max={contourLimits.relief[1]} value={relief} aria-valuetext={`${relief}%`}
              onChange={event => update({ relief: Number(event.target.value) })} />
          </label>
          <label>{zh ? "等高距" : "Contour interval"}
            <select aria-label={zh ? "等高距" : "Contour interval"} value={spacing} onChange={event => update({ spacing: contourSpacing.find(value => value === Number(event.target.value)) ?? spacing })}>
              {contourSpacing.map(value => <option key={value} value={value}>{value} m</option>)}
            </select>
          </label>
          <label>{zh ? "油墨" : "Ink"}
            <select aria-label={zh ? "油墨" : "Ink"} value={ink} onChange={event => update({ ink: inkNames.find(value => value === event.target.value) ?? ink })}>
              {inkNames.map(value => <option key={value} value={value}>{inks[value].name[locale]}</option>)}
            </select>
          </label>
          <label className={s.checkbox}><input type="checkbox" checked={comparison} onChange={event => update({ comparison: event.target.checked })} />
            {zh ? `叠加 +${coastOffset} m 岸线` : `Overlay +${coastOffset} m shoreline`}
          </label>
          <div className={s.actions}>
            <button type="button" onClick={() => update({ seed: seed >= contourLimits.seed[1] ? 1 : seed + 1 })}>{zh ? "换一个地形变体" : "New terrain variation"}</button>
            <button type="button" onClick={() => update(readContour("?study=" + study.id))}>{zh ? "还原" : "Reset"}</button>
          </div>
        </fieldset>
        <fieldset className={s.controls} disabled={!ready || drawing.contours.length === 0}>
          <legend>{zh ? "描线回放" : "Contour replay"}</legend>
          <label>{zh ? "已描等高线" : "Contour levels drawn"}<output>{visible}/{drawing.contours.length}</output>
            <input type="range" aria-label={zh ? "描线进度" : "Contour progress"} min={0} max={drawing.contours.length} value={visible}
              onChange={event => {
                setPlaying(false);
                setTrace(Number(event.target.value));
              }} />
          </label>
          <button type="button" onClick={() => {
            if (visible === drawing.contours.length) setTrace(0);
            setPlaying(!tracing);
          }}>{tracing ? (zh ? "暂停" : "Pause") : (zh ? "播放" : "Play")}</button>
        </fieldset>
      </div>
    </div>
    <section aria-label={zh ? "保存作品" : "Save artwork"} className={s.exports}>
      <div className={s.actions}>
        <button type="button" disabled={!ready || busy} onClick={downloadPoster}>{busy
          ? (zh ? "正在生成海报" : "Generating poster") : (zh ? "下载 PNG 海报" : "Download PNG poster")}</button>
        <button type="button" disabled={!ready} onClick={() => {
          try { saveBrowserFile(recipeJson(), "contour-recipe.json", "application/json;charset=utf-8"); }
          catch { setStatus(zh ? "下载失败，可以从配方框复制。" : "Download failed. Copy the recipe below."); setText(recipeJson()); }
        }}>{zh ? "下载配方 JSON" : "Download recipe JSON"}</button>
        <button type="button" disabled={!ready} onClick={() => setShare(!share)} aria-expanded={share}>{zh ? "分享作品" : "Share print"}</button>
      </div>
      {share && <label>{zh ? "作品链接" : "Print link"}<input readOnly onFocus={event => event.currentTarget.select()}
        value={location.origin + (zh ? "/zh" : "") + contourPath + contourQuery(recipe) + "#contour-desk"} /></label>}
      <p className={s.dimensions}>{posterSize.width} × {posterSize.height} px · PNG</p>
      <details open={text ? true : undefined}>
        <summary>{zh ? "载入 JSON 配方" : "Load JSON recipe"}</summary>
        <label className={s.import}>{zh ? "粘贴配方" : "Paste recipe"}<textarea value={text} maxLength={4096} rows={4} disabled={!ready} onChange={event => setText(event.target.value)} /></label>
        <button type="button" disabled={!ready || !text.trim()} onClick={() => {
          const imported = readContourDocument(text);
          if (imported) {
            setText("");
            update(imported);
          } else setStatus(zh ? "这份配方无法载入，请检查文件内容。" : "This recipe could not be loaded. Check the file contents.");
        }}>{zh ? "应用配方" : "Apply recipe"}</button>
      </details>
      {status && <p role="status">{status}</p>}
    </section>
    <details className={s.notes}>
      <summary>{zh ? "如何读图" : "Reading the print"}</summary>
      <p>{zh ? "六幅地形均为原创构造，图幅相当于 5 × 3.6 公里。每条等高线连接相同海拔的点。同一等高距下，线越密，坡越陡。"
        : "All six landscapes are original models over a 5 × 3.6 km area. A contour joins points at the same elevation. With the same contour interval, closer lines indicate steeper slopes."}</p>
      <p>{zh ? "陆地占比按水位以上的网格估算。连通陆地按共边网格统计，至少八个单元格才计为一片。岛岸上色使用的是当前水位。"
        : "Land cover is estimated from grid cells above the waterline. A land mass requires at least eight edge-connected cells. The fill always uses the current waterline."}</p>
    </details>
  </section>;
}

function TerrainCanvas({ drawing, ink, visible, ready, studyId, locale }: { drawing: TerrainDrawing; ink: Ink; visible: number; ready: boolean; studyId: string; locale: Locale }) {
  const zh = locale === "zh";
  const [pin, setPin] = useState<Point>([.48, .5]);
  const canvas = useRef<HTMLCanvasElement>(null);
  const wash = useRef<{ source: TerrainDrawing; ink: Ink; canvas: HTMLCanvasElement } | null>(null);
  const palette = inks[ink];
  useEffect(() => {
    if (!canvas.current) return;
    if (wash.current?.source !== drawing || wash.current.ink !== ink) {
      wash.current = { source: drawing, ink, canvas: terrainWash(drawing, palette) };
    }
    printMap(canvas.current, drawing, palette, wash.current.canvas, visible);
  }, [drawing, ink, palette, visible]);
  const spot = surveyPoint(drawing.field, ...pin);
  const bound = (value: number) => Math.min(1, Math.max(0, value));
  const alt = Math.round(spot.altitude);
  return <>
    <div className={s.map}>
      {!ready && <Image src={`/contour/${studyId}.webp`} alt={zh ? "地形原版印刷图" : "Original terrain print"} width={480} height={346} unoptimized />}
      <canvas ref={canvas} width={890} height={641} hidden={!ready} aria-hidden="true" />
      <button type="button" hidden={!ready} aria-label={zh ? "地形取样点" : "Terrain survey pin"} aria-describedby="contour-pin-help"
        onClick={event => {
          if (event.detail === 0) return;
          const rect = event.currentTarget.getBoundingClientRect();
          setPin([bound((event.clientX - rect.left) / rect.width), bound((event.clientY - rect.top) / rect.height)]);
        }} onKeyDown={event => {
          if (!["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(event.key)) return;
          event.preventDefault();
          const step = event.shiftKey ? .075 : .015;
          const dx = event.key === "ArrowLeft" ? -step : event.key === "ArrowRight" ? step : 0;
          const dy = event.key === "ArrowUp" ? -step : event.key === "ArrowDown" ? step : 0;
          setPin(([x, y]) => [bound(x + dx), bound(y + dy)]);
        }}>
        <span aria-hidden="true" className={s.pin} style={{ left: `${100 * pin[0]}%`, top: `${100 * pin[1]}%`, background: palette.pin }} />
      </button>
    </div>
    <div className={s.survey}>
      <p id="contour-pin-help">{ready ? (zh ? "点击图面或用方向键取样" : "Click the map or use the arrow keys to sample") : (zh ? "样点读数" : "Sample reading")}</p>
      <output aria-live="polite">
        <span>{zh ? "海拔" : "Elevation"} <strong>{alt} m</strong></span>
        <span>{zh ? "坡度" : "Slope"} <strong>{spot.slope.toFixed(1)}°</strong></span>
        <span>{spot.altitude < drawing.water ? (zh ? "水下" : "Underwater") : (zh ? "陆地" : "On land")}</span>
      </output>
      <small>{zh ? "东 " : ""}{Math.round(terrainExtent.widthMetres * pin[0])} {zh ? "m · 北 " : "m E · "}{Math.round(terrainExtent.heightMetres * (1 - pin[1]))} {zh ? "m" : "m N"}</small>
    </div>
  </>;
}
