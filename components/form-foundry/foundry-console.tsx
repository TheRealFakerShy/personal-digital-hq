"use client";

import { useEffect, useMemo, useRef, useState, type RefObject } from "react";
import { LanguageLink } from "@/components/language-preference";
import { saveBrowserFile } from "@/lib/browser-download";
import { decodeFoundry, encodeFoundry, formOBJ, formPreset, formSTL, formWireSVG, foundryForms, foundryPalettes, foundryPath, initialForm, initialFoundryView, makeFormMesh, type FormRecipe, type FoundryScene, type FoundryView } from "@/lib/form-foundry";
import type { Locale } from "@/lib/site";
import { FormViewport, type FormViewportHandle } from "./form-viewport";
import styles from "./foundry.module.css";

type SavedForm = { title: string; code: string };
const initialScene: FoundryScene = { recipe: initialForm, view: initialFoundryView, pinned: null };
const storageKey = "ronaldoli-form-foundry-v1";
function readSaved(input: unknown): SavedForm[] {
  return Array.isArray(input) ? input.slice(0, 6).filter((value): value is SavedForm => !!value && typeof value.title === "string" && value.title.length <= 40 && typeof value.code === "string" && !!decodeFoundry(value.code)) : [];
}
export function FoundryConsole({ locale }: { locale: Locale }) {
  const zh = locale === "zh", prefix = zh ? "/zh" : "";
  const [scene, setScene] = useState<FoundryScene>(initialScene), [ready, setReady] = useState(false);
  const [message, setMessage] = useState(""), [shared, setShared] = useState("");
  const [saved, setSaved] = useState<SavedForm[]>([]), [name, setName] = useState(""), [importText, setImportText] = useState("");
  const [past, setPast] = useState<FormRecipe[]>([]), [future, setFuture] = useState<FormRecipe[]>([]), [spinning, setSpinning] = useState(false);
  const bAPI = useRef<FormViewportHandle | null>(null);
  const mesh = useMemo(() => makeFormMesh(scene.recipe), [scene.recipe]), aMesh = useMemo(() => scene.pinned ? makeFormMesh(scene.pinned) : null, [scene.pinned]);
  const fitRadius = Math.max(mesh.bounds.radius, aMesh?.bounds.radius ?? 0), code = encodeFoundry(scene), suffix = `?studio=${code}#foundry-console`;
  const number = (n: number) => n.toLocaleString(zh ? "zh-CN" : "en-US", { maximumFractionDigits: 3 });
  useEffect(() => {
    const id = requestAnimationFrame(() => {
      const params = new URLSearchParams(location.search); let stored: FoundryScene | null = null;
      try { const data = JSON.parse(localStorage.getItem(storageKey) ?? "null"); if (data?.version === 1) { stored = decodeFoundry(data.current); setSaved(readSaved(data.collection)); } } catch { }
      const linked = decodeFoundry(params.get("studio")), preset = params.get("form");
      setScene(linked ?? (preset && /^[0-5]$/.test(preset) ? { ...initialScene, recipe: formPreset(Number(preset)) } : stored ?? initialScene));
      if (params.has("studio") && !linked) setMessage(zh ? "这份配置无法读取，已打开可用的形体。" : "That configuration could not be read. An available form is open.");
      setReady(true);
    }); return () => cancelAnimationFrame(id);
  }, [zh]);
  useEffect(() => {
    if (!ready) return;
    const timer = setTimeout(() => {
      try { localStorage.setItem(storageKey, JSON.stringify({ version: 1, current: code, collection: saved })); }
      catch { setMessage(zh ? "浏览器未能保存。请导出配置或复制分享链接。" : "The browser could not save. Export the settings or copy their share link."); }
      const url = new URL(location.href); url.searchParams.set("studio", code); url.searchParams.delete("form"); history.replaceState(history.state, "", url.pathname + url.search + url.hash);
    }, 250); return () => clearTimeout(timer);
  }, [ready, code, saved, zh]);
  useEffect(() => {
    if (!spinning) return;
    const timer = setInterval(() => {
      if (document.hidden || matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.dataset.motionChoice === "reduced") return;
      setScene(value => ({ ...value, view: { ...value.view, yaw: (value.view.yaw + 1) % 360 } }));
    }, 40); return () => clearInterval(timer);
  }, [spinning]);
  function recipe(next: FormRecipe) { setPast(values => [...values, scene.recipe].slice(-24)); setFuture([]); setScene({ ...scene, recipe: next }); setSpinning(false); setShared(""); }
  function view(next: FoundryView) { setScene(value => ({ ...value, view: next })); setSpinning(false); setShared(""); }
  function restore(next: FoundryScene) { setScene(next); setPast([]); setFuture([]); setSpinning(false); setShared(""); }
  function undo(redo = false) {
    const stack = redo ? future : past, next = stack.at(-1); if (!next) return;
    if (redo) { setFuture(stack.slice(0, -1)); setPast(values => [...values, scene.recipe].slice(-24)); }
    else { setPast(stack.slice(0, -1)); setFuture(values => [...values, scene.recipe].slice(-24)); }
    setScene({ ...scene, recipe: next }); setSpinning(false);
  }
  async function downloadPNG(ref: RefObject<FormViewportHandle | null>) {
    try { const blob = await ref.current?.png(); if (!blob) throw new Error("Preview unavailable"); saveBrowserFile(blob, "form-foundry.png", "image/png"); }
    catch { setMessage(zh ? "PNG 未能导出，请使用线框 SVG 或模型文件。" : "PNG export failed. Use the wireframe SVG or model files."); }
  }
  function share() { const url = location.origin + prefix + foundryPath + suffix; setShared(url); void navigator.clipboard?.writeText(url).then(() => setMessage(zh ? "配置链接已复制，包含 A、B 与观察视角。" : "Settings link copied with A, B and the shared view.")).catch(() => setMessage(zh ? "请手动复制下方链接。" : "Copy the link below.")); }
  return <section id="foundry-console" className={styles.console} aria-labelledby="foundry-console-title">
    <header className={styles.consoleHeading}><div><p className={styles.kicker}>{zh ? "从坐标，到一个立体形态" : "FROM COORDINATES TO A FORM"}</p><h2 id="foundry-console-title">{zh ? "你的形态工作台" : "Your form workbench"}</h2></div><span className={styles.meshBadge}>{mesh.closed ? (zh ? "封闭网格" : "Closed mesh") : (zh ? "开放边界" : "Open boundary")}</span></header>
    <fieldset className={styles.controls} disabled={!ready}><legend className={styles.srOnly}>{zh ? "形态参数" : "Form parameters"}</legend>
      <label>{zh ? "形体" : "Form"}<select aria-label={zh ? "形体" : "Form"} value={scene.recipe.form} onChange={event => recipe(formPreset(Number(event.target.value), scene.recipe.detail))}>{foundryForms.map((form, i) => <option key={form.id} value={i}>{form.title[locale]}</option>)}</select></label>
      <label>{zh ? "网格精度" : "Mesh detail"}<select aria-label={zh ? "网格精度" : "Mesh detail"} value={scene.recipe.detail} onChange={event => recipe({ ...scene.recipe, detail: Number(event.target.value) })}>{(zh ? ["草稿", "平衡", "精细"] : ["Draft", "Balanced", "Fine"]).map((label, i) => <option key={i} value={i}>{label}</option>)}</select></label>
      <label>{zh ? "配色" : "Colour"}<select aria-label={zh ? "配色" : "Colour"} value={scene.view.palette} onChange={event => view({ ...scene.view, palette: Number(event.target.value) })}>{foundryPalettes.map((palette, i) => <option key={i} value={i}>{palette.name[locale]}</option>)}</select></label>
      <label>{zh ? "投影方式" : "Projection"}<select aria-label={zh ? "投影方式" : "Projection"} value={+scene.view.ortho} onChange={event => view({ ...scene.view, ortho: event.target.value === "1" })}><option value="0">{zh ? "透视" : "Perspective"}</option><option value="1">{zh ? "正交" : "Orthographic"}</option></select></label>
      {(["fullness", "stretch", "ripple"] as const).map(key => <label key={key}>{({ fullness: zh ? "饱满度" : "Fullness", stretch: zh ? "竖向拉伸" : "Vertical stretch", ripple: zh ? "表面起伏" : "Surface ripple" })[key]}<output>{scene.recipe[key]}</output><input aria-label={({ fullness: zh ? "饱满度" : "Fullness", stretch: zh ? "竖向拉伸" : "Vertical stretch", ripple: zh ? "表面起伏" : "Surface ripple" })[key]} type="range" min={key === "ripple" ? 0 : 60} max={key === "fullness" ? 150 : key === "stretch" ? 180 : 24} step={key === "ripple" ? 2 : 5} value={scene.recipe[key]} onChange={event => recipe({ ...scene.recipe, [key]: Number(event.target.value) })}/></label>)}
      <label>{zh ? "缩放" : "Zoom"}<output>{scene.view.zoom}%</output><input aria-label={zh ? "缩放" : "Zoom"} type="range" min="60" max="180" step="5" value={scene.view.zoom} onChange={event => view({ ...scene.view, zoom: Number(event.target.value) })}/></label>
    </fieldset>
    <div className={scene.pinned ? styles.doubleView : styles.singleView}>
      {aMesh && <FormViewport mesh={aMesh} view={scene.view} fitRadius={fitRadius} locale={locale} label="A" onView={view}/>}
      <FormViewport mesh={mesh} view={scene.view} fitRadius={fitRadius} locale={locale} label="B" onView={view} apiRef={bAPI}/>
    </div>
    <p id="foundry-keyboard" className={styles.help}>{zh ? "拖动旋转。聚焦观察区后，方向键旋转，+ / − 缩放。A 与 B 共用同一视角和显示比例。" : "Drag to orbit. Focus a view, then use arrows to rotate and + / − to zoom. A and B share the same camera and scale."}</p>
    <fieldset className={styles.viewControls} disabled={!ready}><legend className={styles.srOnly}>{zh ? "观察与布光" : "View and lighting"}</legend>
      <label>{zh ? "水平角" : "Yaw"}<output>{scene.view.yaw}°</output><input aria-label={zh ? "水平角" : "Yaw"} type="range" min="0" max="359" value={scene.view.yaw} onChange={event => view({ ...scene.view, yaw: Number(event.target.value) })}/></label>
      <label>{zh ? "俯仰角" : "Pitch"}<output>{scene.view.pitch}°</output><input aria-label={zh ? "俯仰角" : "Pitch"} type="range" min="-75" max="75" value={scene.view.pitch} onChange={event => view({ ...scene.view, pitch: Number(event.target.value) })}/></label>
      <label>{zh ? "光源方向" : "Light direction"}<output>{scene.view.light}°</output><input aria-label={zh ? "光源方向" : "Light direction"} type="range" min="0" max="345" step="15" value={scene.view.light} onChange={event => view({ ...scene.view, light: Number(event.target.value) })}/></label>
      <label className={styles.check}><input type="checkbox" checked={scene.view.wire} onChange={event => view({ ...scene.view, wire: event.target.checked })}/>{zh ? "叠加线框" : "Overlay wireframe"}</label>
      <label className={styles.check}><input type="checkbox" checked={scene.view.slice} onChange={event => view({ ...scene.view, slice: event.target.checked })}/>{zh ? "打开水平剖切" : "Open a horizontal section"}</label>
      <label>{zh ? "剖切高度" : "Section height"}<output>{scene.view.cut}%</output><input aria-label={zh ? "剖切高度" : "Section height"} type="range" min="-100" max="100" step="5" disabled={!scene.view.slice} value={scene.view.cut} onChange={event => view({ ...scene.view, cut: Number(event.target.value) })}/></label>
    </fieldset>
    <div className={styles.actions}>
      <button disabled={!ready} onClick={() => setScene({ ...scene, pinned: { ...scene.recipe } })}>{zh ? "固定 B 为 A" : "Pin B as A"}</button>
      {scene.pinned && <><button onClick={() => recipe({ ...scene.pinned! })}>{zh ? "将 A 恢复到 B" : "Restore A to B"}</button><button onClick={() => setScene({ ...scene, pinned: null })}>{zh ? "收起 A" : "Close A"}</button></>}
      <button disabled={!past.length} onClick={() => undo()}>{zh ? "撤销形态编辑" : "Undo form edit"}</button><button disabled={!future.length} onClick={() => undo(true)}>{zh ? "重做形态编辑" : "Redo form edit"}</button>
      <button disabled={!ready} onClick={() => view({ ...scene.view, yaw: 0, pitch: 0 })}>{zh ? "正面" : "Front"}</button><button disabled={!ready} onClick={() => view({ ...scene.view, yaw: 0, pitch: -75 })}>{zh ? "高处俯看" : "High view"}</button><button disabled={!ready} onClick={() => view({ ...initialFoundryView, palette: scene.view.palette })}>{zh ? "重置视角" : "Reset view"}</button>
      <button disabled={!ready} aria-pressed={spinning} onClick={() => { if (!spinning && (matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.dataset.motionChoice === "reduced")) { setMessage(zh ? "减少动效已开启，请用拖动或方向键旋转。" : "Reduced motion is enabled. Drag or use the arrow keys to rotate."); return; } setSpinning(!spinning); }}>{spinning ? (zh ? "停止转动" : "Stop orbit") : (zh ? "自动转动" : "Auto orbit")}</button>
    </div>
    <div className={styles.metrics}><div><span>{zh ? "B 顶点" : "B vertices"}</span><strong data-testid="foundry-vertices">{number(mesh.vertices.length)}</strong></div><div><span>{zh ? "B 三角面" : "B triangles"}</span><strong data-testid="foundry-faces">{number(mesh.faces.length)}</strong></div><div><span>{zh ? "B 表面积" : "B surface area"}</span><strong>{number(mesh.area)}</strong></div><div><span>{zh ? "B 包围体积" : "B enclosed volume"}</span><strong data-testid="foundry-volume">{number(mesh.volume)}</strong></div></div>
    <p className={styles.units}>{zh ? `B 外包尺寸：${mesh.bounds.size.map(number).join(" × ")}。长度、面积与体积均按模型坐标计算。` : `B bounding dimensions: ${mesh.bounds.size.map(number).join(" × ")}. Length, area and volume use model coordinates.`}</p>
    {aMesh && <div className={styles.comparison}><table><caption>{zh ? "两种形态的几何比较" : "Geometry comparison"}</caption><thead><tr><th>{zh ? "形态" : "Form"}</th><th>{zh ? "表面积" : "Surface area"}</th><th>{zh ? "包围体积" : "Enclosed volume"}</th><th>{zh ? "三角面" : "Triangles"}</th></tr></thead><tbody>{[["A", aMesh], ["B", mesh]].map(([label, value]) => { const m = value as typeof mesh; return <tr key={label as string}><th>{label as string}</th><td>{number(m.area)}</td><td>{number(m.volume)}</td><td>{number(m.faces.length)}</td></tr>; })}</tbody></table></div>}
    <div className={styles.keepGrid}><section><h3>{zh ? "把形体带走" : "Take the form with you"}</h3><p>{zh ? "OBJ / STL 保留完整网格与模型坐标；线框 SVG 保留完整投影，PNG 记录当前预览。剖切用于观察，不会改变几何文件。" : "OBJ / STL keep the complete mesh in model coordinates. Wireframe SVG keeps the full projection; PNG records the current preview. Sections are viewing aids and do not alter geometry files."}</p><div className={styles.actions}>
      <button disabled={!ready} onClick={() => void downloadPNG(bAPI)}>{zh ? "下载 B 预览 PNG" : "Download B preview PNG"}</button><button disabled={!ready} onClick={() => saveBrowserFile(formWireSVG(mesh, scene.view, 800, 600, fitRadius), "form-foundry-wireframe.svg", "image/svg+xml")}>{zh ? "下载 B 线框 SVG" : "Download B wireframe SVG"}</button>
      <button disabled={!ready} onClick={() => saveBrowserFile(formOBJ(mesh), "form-foundry.obj", "text/plain")}>{zh ? "导出 B 模型 OBJ" : "Export B model OBJ"}</button><button disabled={!ready} onClick={() => saveBrowserFile(new Blob([formSTL(mesh)]), "form-foundry.stl", "model/stl")}>{zh ? "导出 B 模型 STL" : "Export B model STL"}</button>
      <button disabled={!ready} onClick={() => saveBrowserFile(JSON.stringify({ version: 1, studio: code }, null, 2), "form-foundry-settings.json", "application/json")}>{zh ? "导出配置 JSON" : "Export settings JSON"}</button><button disabled={!ready} onClick={share}>{zh ? "分享工作台" : "Share workbench"}</button>
    </div>{shared && <label>{zh ? "工作台链接" : "Workbench link"}<input aria-label={zh ? "工作台链接" : "Workbench link"} readOnly value={shared} onFocus={event => event.target.select()}/></label>}<LanguageLink zh={zh} href={(zh ? "" : "/zh") + foundryPath + suffix}>{zh ? "带着两种形态切换到 English" : "Continue with both forms in 中文"}</LanguageLink></section>
    <section><h3>{zh ? "我的形态收藏" : "My form collection"}</h3><p>{zh ? "当前工作台自动保存在此浏览器。最多另存六份命名配置；跨设备继续可用链接或 JSON。" : "The current workbench is saved in this browser. Keep up to six named versions; a link or JSON can move them between devices."}</p><label>{zh ? "配置名称" : "Version name"}<input aria-label={zh ? "配置名称" : "Version name"} maxLength={40} value={name} onChange={event => setName(event.target.value)}/></label><button disabled={!ready || saved.length >= 6} onClick={() => { setSaved([...saved, { title: name.trim() || foundryForms[scene.recipe.form].title[locale], code }]); setName(""); setMessage(zh ? "配置已加入收藏。" : "Version added to the collection."); }}>{zh ? "收藏当前工作台" : "Save this workbench"}</button><ul className={styles.saved}>{saved.map((entry, i) => <li key={i}><button onClick={() => { const next = decodeFoundry(entry.code); if (next) restore(next); }}>{entry.title}</button><button aria-label={zh ? `移除 ${entry.title}` : `Remove ${entry.title}`} onClick={() => setSaved(saved.filter((_, index) => index !== i))}>{zh ? "移除" : "Remove"}</button></li>)}</ul>{saved.length === 6 && <p>{zh ? "收藏已满，请先移除一份配置。" : "The collection is full. Remove a version before saving another."}</p>}</section></div>
    <details className={styles.details}><summary>{zh ? "恢复配置代码或 JSON" : "Restore a settings code or JSON"}</summary><label>{zh ? "配置代码或 JSON" : "Settings code or JSON"}<textarea aria-label={zh ? "配置代码或 JSON" : "Settings code or JSON"} maxLength={2000} rows={4} value={importText} onChange={event => setImportText(event.target.value)}/></label><button disabled={!ready} onClick={() => { try { let code = importText.trim(); if (code.startsWith("{")) { const data = JSON.parse(code); if (data.version !== 1 || typeof data.studio !== "string") throw new Error("version"); code = data.studio; } const next = decodeFoundry(code); if (!next) throw new Error("settings"); restore(next); setMessage(zh ? "工作台已恢复。" : "Workbench restored."); } catch { setMessage(zh ? "无法恢复配置，请检查版本和参数范围。" : "Settings could not be restored. Check the version and parameter ranges."); } }}>{zh ? "恢复工作台" : "Restore workbench"}</button></details>
    <p role="status" className={styles.status}>{message}</p><noscript><p>{zh ? "启用 JavaScript 后可编辑与导出模型。下方六种形体与方法说明可直接阅读。" : "Enable JavaScript to edit and export models. The six forms and method notes below remain readable."}</p></noscript>
  </section>;
}
