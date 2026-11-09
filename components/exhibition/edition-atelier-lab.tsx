"use client";
import NextImage from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { artworks, artPath } from "@/lib/art-notebook";
import { useHydrated } from "@/lib/use-hydrated";
import { saveBrowserFile } from "@/lib/browser-download";
import { siteUrl, type Locale } from "@/lib/site";
import { defaultEdition, editionArtIds, editionDimensions, editionFormats, editionHash, editionLayouts, editionPalettes, editionPresets, editionRecipe, graphemes, readEditionHash, readEditionRecipe, validEditionText, type EditionState, type EditionText } from "@/lib/edition-atelier";
import { drawEdition, editionPng } from "@/lib/edition-render";
import s from "./edition-atelier.module.css";

const copy = {
  en: { formats: ["Portrait poster", "Square card", "Landscape cover"], layouts: ["Gallery frame", "Caption panel", "Side by side"], palettes: ["Warm paper", "Midnight violet", "Deep lagoon"], presets: ["Moonlit paper", "Astral midnight", "Before the impact", "Type and orbit"] },
  zh: { formats: ["竖版海报", "方形卡片", "横版封面"], layouts: ["留白画框", "文字面板", "左右对读"], palettes: ["暖纸", "午夜紫", "深湖绿"], presets: ["月下纸笺", "星夜讲堂", "冲击之前", "字与轨道"] },
} as const;
function defaultText(state: EditionState, locale: Locale): EditionText {
  const piece = artworks.find(a => a.id === state.art);
  return { title: piece?.[locale].title ?? (locale === "zh" ? "给想象，留一点空间。" : "Leave a little room for imagination."), caption: locale === "zh" ? "一幅画，换一种观看的节奏。" : "One scene. A different rhythm of looking." };
}
const imageCache = new Map<string, Promise<HTMLImageElement>>();
function loadArt(state: EditionState) {
  if (state.art === "type-only") return Promise.resolve(null);
  const src = artPath(state.art);
  let cached = imageCache.get(src);
  if (!cached) { cached = new Promise<HTMLImageElement>((resolve, reject) => { const image = new window.Image(); image.onload = () => resolve(image); image.onerror = () => { imageCache.delete(src); reject(Error("image-load")); }; image.src = src; }); imageCache.set(src, cached); }
  return cached;
}

function EditionCanvas({ state, text, guides, locale, onPaint }: { state: EditionState; text: EditionText; guides: boolean; locale: Locale; onPaint?: (key: string) => void }) {
  const ref = useRef<HTMLCanvasElement>(null), version = useRef(0), [painted, setPainted] = useState(false), [failure, setFailure] = useState(false), [retry, setRetry] = useState(0);
  const key = JSON.stringify([state, text]);
  useEffect(() => {
    const current = ++version.current;
    const frame = requestAnimationFrame(() => {
      void Promise.all([loadArt(state), document.fonts.ready]).then(([image]) => {
        if (current !== version.current || !ref.current) return;
        drawEdition(ref.current, state, text, image, 1, guides); setPainted(true); setFailure(false); onPaint?.(key);
      }).catch(() => { if (current === version.current) setFailure(true); });
    });
    function invalidate() { version.current++; }
    return () => { cancelAnimationFrame(frame); invalidate(); };
  }, [state, text, guides, key, retry, onPaint]);
  const piece = artworks.find(a => a.id === state.art), [width, height] = editionDimensions[state.format];
  return <div className={s.canvasFrame} style={{ aspectRatio: `${width}/${height}` }}>
    {!painted ? <div className={s.staticPreview}>{piece ? <NextImage src={artPath(piece.id)} width={piece.width} height={piece.height} alt={piece[locale].alt} unoptimized/> : <b>LJL</b>}<strong>{text.title}</strong><p>{text.caption}</p></div> : null}
    <canvas ref={ref} hidden={!painted} role="img" aria-label={`${locale === "zh" ? "装帧预览" : "Edition preview"}: ${text.title}`}/>
    {failure ? <div className={s.canvasError} role="status"><p>{locale === "zh" ? "预览未能绘制，当前设计参数已保留。" : "The preview could not be drawn. Your design settings are retained."}</p><button type="button" onClick={() => setRetry(v => v + 1)}>{locale === "zh" ? "重试预览" : "Retry preview"}</button></div> : null}
  </div>;
}

export function EditionAtelierLab({ locale }: { locale: Locale }) {
  const zh = locale === "zh", c = copy[locale], ready = useHydrated();
  const [state, setState] = useState<EditionState>({ ...defaultEdition }), [text, setText] = useState<EditionText>(() => defaultText(defaultEdition, locale));
  const [draft, setDraft] = useState(text), [guides, setGuides] = useState(false), [paintedKey, setPaintedKey] = useState("");
  const [pinned, setPinned] = useState<{ state: EditionState; text: EditionText } | null>(null), [density, setDensity] = useState<1 | 2>(2);
  const [message, setMessage] = useState(""), [error, setError] = useState(""), [fallback, setFallback] = useState(""), [exporting, setExporting] = useState(false), [pngUrl, setPngUrl] = useState("");
  const [pngName, setPngName] = useState("ljl-edition.png");
  const copyToken = useRef(0), importToken = useRef(0), blobUrl = useRef("");
  const key = JSON.stringify([state, text]), painted = key === paintedKey, [width, height] = editionDimensions[state.format];
  function clear() { copyToken.current++; importToken.current++; setMessage(""); setFallback(""); setError(""); }
  function applyState(next: EditionState) { clear(); setState({ ...next }); }
  function preset(index: number) { const next = { ...editionPresets[index] }, words = defaultText(next, locale); applyState(next); setText(words); setDraft(words); }
  useEffect(() => {
    let frame = 0;
    let initial = true;
    function restore() {
      const first = initial; initial = false;
      if (!location.hash.startsWith("#edition=")) return;
      const next = readEditionHash(location.hash);
      frame = requestAnimationFrame(() => {
        copyToken.current++; importToken.current++; setFallback("");
        if (!next) { setMessage(zh ? "分享参数无法读取，已保留当前设计。" : "Shared settings could not be read. Current design retained."); return; }
        setState(next); if (first) { const words = defaultText(next, locale); setText(words); setDraft(words); } setError(""); setMessage(zh ? "已载入版式参数；自填文字不会随链接分享。" : "Layout settings loaded; custom text is excluded from links.");
      });
    }
    restore(); window.addEventListener("hashchange", restore); window.addEventListener("popstate", restore);
    function invalidate() { copyToken.current++; importToken.current++; }
    return () => { cancelAnimationFrame(frame); invalidate(); window.removeEventListener("hashchange", restore); window.removeEventListener("popstate", restore); };
  }, [zh, locale]);
  useEffect(() => () => { if (blobUrl.current) URL.revokeObjectURL(blobUrl.current); }, []);
  async function share() {
    const token = ++copyToken.current, url = `${siteUrl}${zh ? "/zh" : ""}/life/edition-atelier${editionHash(state)}`;
    setFallback(""); try { await navigator.clipboard.writeText(url); if (token === copyToken.current) setMessage(zh ? "版式链接已复制，包含图片与版式参数，不含自填文字。" : "Layout link copied. It includes the artwork and layout settings, without custom text."); }
    catch { if (token === copyToken.current) { setFallback(url); setMessage(zh ? "请复制下方版式链接。" : "Copy the layout link below."); } }
  }
  function recipe() { clear(); const content = editionRecipe(state, text); try { saveBrowserFile(content, "ljl-edition.json", "application/json;charset=utf-8"); setMessage(zh ? "设计文件已准备下载，包含当前图片、版式、标题和题注。" : "Design file prepared with the current artwork, layout, title and caption."); } catch { setFallback(content); setMessage(zh ? "下载未完成，可复制下方 JSON 保存。" : "Download unavailable. Copy the JSON below."); } }
  async function importRecipe(file?: File) {
    if (!file) return; clear(); const token = ++importToken.current;
    if (file.size > 32000) { setError(zh ? "请选择不超过 32 KB 的设计 JSON；当前设计保持不变。" : "Choose a design JSON up to 32 KB. Current design retained."); return; }
    try { const value = readEditionRecipe(await file.text()); if (token !== importToken.current) return; if (!value) throw Error("invalid"); setState(value.state); setText(value.text); setDraft(value.text); setMessage(zh ? "设计文件已载入，可以继续编辑。" : "Design loaded and ready to edit."); }
    catch { if (token === importToken.current) setError(zh ? "设计文件格式或参数不正确；当前设计保持不变。" : "Invalid design file or parameters. Current design retained."); }
  }
  async function png() {
    clear(); setExporting(true);
    try {
      const [image] = await Promise.all([loadArt(state), document.fonts.ready]), canvas = document.createElement("canvas");
      const result = drawEdition(canvas, state, text, image, density, false);
      if (result.textBottom > result.safeBottom + 1) throw Error("text-overflow");
      const blob = await editionPng(canvas), url = URL.createObjectURL(blob);
      if (blobUrl.current) URL.revokeObjectURL(blobUrl.current); blobUrl.current = url; setPngUrl(url); setPngName(`ljl-edition-${state.format}-${density}x.png`);
      const link = document.createElement("a"); link.href = url; link.download = `ljl-edition-${state.format}-${density}x.png`; link.click();
      setMessage(zh ? `PNG 已准备下载：${result.width} × ${result.height} 像素，辅助线已隐藏。` : `PNG prepared: ${result.width} × ${result.height} pixels, with guides hidden.`);
    } catch { setMessage(zh ? "PNG 未能导出。请重试，或先保存设计 JSON 保留参数和文字。" : "PNG export failed. Retry or save the design JSON to keep your settings and text."); }
    finally { setExporting(false); }
  }
  return <div className={s.lab} data-testid="edition-lab">
    <div className={s.presets} role="group" aria-label={zh ? "载入装帧示例" : "Load an edition example"}>{c.presets.map((label, i) => <button type="button" key={label} disabled={!ready || exporting} onClick={() => preset(i)}><span>0{i + 1}</span>{label}</button>)}</div>
    <div className={s.deskGrid}><section className={s.preview} aria-label={zh ? "当前设计预览" : "Current edition preview"}><div className={s.previewBar}><span>{zh ? "当前设计" : "CURRENT EDITION"}</span><span>{width} × {height}</span></div><EditionCanvas state={state} text={text} guides={guides} locale={locale} onPaint={setPaintedKey}/><p role="status" className={s.note}>{!ready ? zh ? "默认图片与文字可直接阅读；启用 JavaScript 后可编辑和导出。" : "The default image and text remain readable. Enable JavaScript to edit and export." : painted ? zh ? "预览已更新。导出使用相同版式与实际字体。" : "Preview updated. Export uses the same layout and resolved fonts." : zh ? "正在绘制当前设计…" : "Drawing the current edition…"}</p><label className={s.check}><input type="checkbox" checked={guides} disabled={!ready || exporting} onChange={event => setGuides(event.target.checked)}/>{zh ? "显示辅助线（仅预览）" : "Show guides (preview only)"}</label></section>
    <fieldset className={s.controls} disabled={!ready || exporting}><legend>{zh ? "装帧设置" : "Edition settings"}</legend>
      <label>{zh ? "画面" : "Artwork"}<select aria-label={zh ? "画面" : "Artwork"} value={state.art} onChange={event => applyState({ ...state, art: event.target.value as EditionState["art"] })}>{editionArtIds.map(id => <option key={id} value={id}>{artworks.find(a => a.id === id)?.[locale].title ?? (zh ? "纯文字与轨道" : "Type and orbit")}</option>)}</select></label>
      <div className={s.controlPair}>{(["format", "layout", "palette"] as const).map((field, index) => {
        const values = [editionFormats, editionLayouts, editionPalettes][index], labels = [c.formats, c.layouts, c.palettes][index], name = (zh ? ["尺寸", "版式", "配色"] : ["Format", "Layout", "Palette"])[index];
        return <label key={field}>{name}<select aria-label={name} value={state[field]} onChange={event => applyState({ ...state, [field]: event.target.value })}>{values.map((v, i) => <option value={v} key={v}>{labels[i]}</option>)}</select></label>;
      })}<label>{zh ? "图片适配" : "Image fit"}<select aria-label={zh ? "图片适配" : "Image fit"} value={state.fit} onChange={event => applyState({ ...state, fit: event.target.value as "contain" | "cover" })}><option value="contain">{zh ? "完整显示" : "Keep full image"}</option><option value="cover">{zh ? "裁切填满" : "Crop to fill"}</option></select></label></div>
      <p className={s.note}>{zh ? "横版的“左右对读”将文字放在左侧；竖版与方形会自动上下排列。切换画面不会改写自填文字。" : "Side by side places text on the left in landscape; portrait and square stack it below. Changing artwork keeps your custom text."}</p>
      <fieldset className={s.cropControls} disabled={state.fit !== "cover" || state.art === "type-only"}><legend>{zh ? "裁切取景" : "Crop framing"}</legend>{(["x", "y", "zoom"] as const).map(field => <label key={field} htmlFor={`edition-crop-${field}`}>{field === "x" ? zh ? "水平取景" : "Horizontal framing" : field === "y" ? zh ? "垂直取景" : "Vertical framing" : zh ? "放大" : "Zoom"}<output aria-hidden="true">{field === "zoom" ? (state.zoom / 10).toFixed(1) + "×" : state[field] + "%"}</output><input id={`edition-crop-${field}`} type="range" min={field === "zoom" ? 10 : 0} max={field === "zoom" ? 20 : 100} step={1} value={state[field]} onChange={event => applyState({ ...state, [field]: Number(event.target.value) })}/></label>)}</fieldset>
      <form noValidate onSubmit={event => { event.preventDefault(); clear(); if (!validEditionText(draft)) { setError(zh ? "标题须为 1–64 个字符，题注不超过 140 个字符。已保留上次应用的文字。" : "Use a title of 1–64 characters and a caption up to 140. Previous applied text retained."); return; } setText({ ...draft }); }}><label>{zh ? "标题" : "Title"}<input aria-label={zh ? "标题" : "Title"} aria-describedby="edition-text-note edition-title-count" value={draft.title} onChange={event => { clear(); setDraft(old => ({ ...old, title: event.target.value })); }}/><small id="edition-title-count">{graphemes(draft.title).length} / 64</small></label><label>{zh ? "题注" : "Caption"}<textarea aria-label={zh ? "题注" : "Caption"} aria-describedby="edition-caption-count" value={draft.caption} rows={3} onChange={event => { clear(); setDraft(old => ({ ...old, caption: event.target.value })); }}/><small id="edition-caption-count">{graphemes(draft.caption).length} / 140</small></label><p id="edition-text-note" className={s.note}>{zh ? "换行按空格排版，文字大小自动适配。编辑后点击应用。" : "Line breaks become spaces; type size fits automatically. Apply after editing."}</p><button type="submit">{zh ? "应用文字" : "Apply text"}</button><button type="button" onClick={() => { const next = defaultText(state, locale); clear(); setText(next); setDraft(next); }}>{zh ? "恢复这幅画的题字" : "Use this artwork’s default text"}</button></form>
    </fieldset></div>
    <p className={s.note}>{draft.title !== text.title || draft.caption !== text.caption ? zh ? "有尚未应用的文字；预览和导出使用上次应用的版本。" : "Text edits are unapplied; preview and exports use the last applied version." : ""}</p>
    <section className={s.comparison} aria-labelledby="edition-compare-title"><h3 id="edition-compare-title">{zh ? "保留一版，再试另一种气质。" : "Keep one edition. Try another mood."}</h3><div className={s.actions}><button type="button" disabled={!ready || exporting} onClick={() => { clear(); setPinned({ state: { ...state }, text: { ...text } }); }}>{zh ? "固定当前设计" : "Pin current design"}</button>{pinned ? <><button type="button" disabled={exporting} onClick={() => { applyState(pinned.state); setText({ ...pinned.text }); setDraft({ ...pinned.text }); }}>{zh ? "恢复固定设计" : "Restore pinned design"}</button><button type="button" disabled={exporting} onClick={() => setPinned(null)}>{zh ? "移除对照" : "Clear reference"}</button></> : null}</div>{pinned ? <div className={s.pinned}><EditionCanvas state={pinned.state} text={pinned.text} guides={false} locale={locale}/><div><h4>{zh ? "固定设计" : "Pinned edition"}</h4><p>{pinned.text.title}</p><p>{pinned.text.caption}</p><details><summary>{zh ? "查看完整参数" : "Inspect complete settings"}</summary><pre>{editionRecipe(pinned.state, pinned.text)}</pre></details></div></div> : <p>{zh ? "固定设计暂存在当前页面。需要稍后继续时，可恢复它，再保存设计文件。" : "A reference lasts on this page. Restore it and save a design file to continue later."}</p>}</section>
    <section className={s.export} aria-labelledby="edition-export-title"><div><p className="eyebrow">TAKE IT WITH YOU / {zh ? "把设计带走" : "YOUR EDITION"}</p><h3 id="edition-export-title">{zh ? "一张成图，一份可续改的底稿。" : "A finished image. An editable recipe."}</h3><p>{zh ? "PNG 包含已应用文字和来源署名。JSON 包含图片、版式和自填文字；版式分享链接仅携带图片与版式参数。" : "PNG includes applied text and source credit. JSON carries artwork, layout and custom text; layout links carry only artwork and layout settings."}</p></div><div><label>{zh ? "PNG 分辨率" : "PNG resolution"}<select value={density} disabled={!ready || exporting} onChange={event => setDensity(Number(event.target.value) as 1 | 2)}><option value={1}>1× / {width} × {height}</option><option value={2}>2× / {width * 2} × {height * 2}</option></select></label><div className={s.actions}><button type="button" disabled={!ready || !painted || exporting} onClick={() => void png()}>{exporting ? zh ? "正在导出…" : "Exporting…" : zh ? "导出 PNG" : "Export PNG"}</button><button type="button" disabled={!ready || exporting} onClick={recipe}>{zh ? "保存设计 JSON" : "Save design JSON"}</button><button type="button" disabled={!ready || exporting} onClick={() => void share()}>{zh ? "分享版式" : "Share layout"}</button></div><label className={s.importLabel}>{zh ? "载入设计 JSON" : "Load design JSON"}<input type="file" accept=".json,application/json" disabled={!ready || exporting} onChange={event => { void importRecipe(event.target.files?.[0]); event.target.value = ""; }}/></label><Link href={`${zh ? "" : "/zh"}/life/edition-atelier${editionHash(state)}`}>{zh ? "English · 保留版式参数" : "中文 · keep layout settings"} ↗</Link></div></section>
    <p role="status" className={s.note}>{error || message}</p>{fallback ? <label>{zh ? "可复制的内容" : "Content to copy"}<textarea readOnly rows={5} value={fallback}/></label> : null}{pngUrl ? <a className={s.directDownload} href={pngUrl} download={pngName}>{zh ? "手动保存最近生成的 PNG" : "Save the most recently generated PNG manually"} ↓</a> : null}
  </div>;
}
