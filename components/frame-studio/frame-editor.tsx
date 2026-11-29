"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type ChangeEvent, type CSSProperties, type PointerEvent, type RefObject } from "react";
import { saveBrowserFile } from "@/lib/browser-download";
import { defaultFrameSettings, defaultRecipe, encodeFrameRecipe, frameCrop, frameOutputSize, framePath, framePosition, frameRatios, frameSceneIds, frameScenes, frameTones, parseFrameRecipe, type FrameBounds, type FrameRecipe, type FrameSceneId, type FrameSettings } from "@/lib/frame-studio";
import type { Locale } from "@/lib/site";
import { LanguageLink } from "@/components/language-preference";
import { drawFrame, frameBlob, loadFrameImage } from "./frame-canvas";
import styles from "./frame-studio.module.css";

const studioKey = "ronaldoli-frame-studio-v1";
type Pin = "a" | "b";
type LocalImage = FrameBounds & { url: string; name: string };
type Pins = Record<Pin, FrameRecipe | null>;

function closePrivatePhoto(url: RefObject<string>, revision: RefObject<number>) {
  revision.current++;
  if (url.current) URL.revokeObjectURL(url.current);
  url.current = "";
}

function readStudio(value: string | null) {
  try {
    const saved: unknown = JSON.parse(value ?? "null");
    if (!Array.isArray(saved)) return [];
    return saved.slice(0, 3).map(item => typeof item === "string" ? parseFrameRecipe(item) : null);
  } catch {
    return [];
  }
}

function PinPreview({ pin, slot, locale, onRestore }: { pin: FrameRecipe | null; slot: Pin; locale: Locale; onRestore: () => void }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [failed, setFailed] = useState(false);
  const zh = locale === "zh";
  useEffect(() => {
    if (!pin) return;
    let active = true;
    loadFrameImage(frameScenes[pin.scene].image).then(image => {
      if (active && canvas.current) {
        drawFrame(canvas.current, image, pin, 480);
        setFailed(false);
      }
    }).catch(() => { if (active) setFailed(true); });
    return () => { active = false; };
  }, [pin]);
  const scene = pin && frameScenes[pin.scene];
  return <article className={styles.pin}>
    <h3>{slot.toUpperCase()} <span>{scene?.label[locale]}</span></h3>
    {pin && scene ? <>
      <div className={styles.pinImage}><canvas ref={canvas} role="img" aria-label={scene.alt[locale]} /></div>
      {failed && <p role="status">{zh ? "预览无法绘制。" : "Could not draw the preview."}</p>}
      <p>{frameRatios[pin.ratio].label} · {frameTones[pin.tone].label[locale]} · {pin.zoom}%</p>
      <button type="button" onClick={onRestore}>{zh ? `继续编辑 ${slot.toUpperCase()}` : `Edit ${slot.toUpperCase()}`}</button>
    </> : <p>{zh ? "编辑后，将当前构图固定到这里。" : "Pin the current frame here after editing."}</p>}
  </article>;
}

export function FrameEditor({ locale }: { locale: Locale }) {
  const zh = locale === "zh";
  const [ready, setReady] = useState(false);
  const [scene, setScene] = useState<FrameSceneId>(defaultRecipe.scene);
  const [settings, setSettings] = useState<FrameSettings>(defaultRecipe);
  const [pins, setPins] = useState<Pins>({ a: null, b: null });
  const [privateImage, setPrivateImage] = useState<LocalImage | null>(null);
  const [guides, setGuides] = useState(true);
  const [split, setSplit] = useState(50);
  const [imageReady, setImageReady] = useState("");
  const [message, setMessage] = useState("");
  const [share, setShare] = useState("");
  const [busy, setBusy] = useState(false);
  const sourceNode = useRef<HTMLImageElement>(null);
  const edited = useRef<HTMLCanvasElement>(null);
  const original = useRef<HTMLCanvasElement>(null);
  const importRequest = useRef(0);
  const privateUrl = useRef("");
  const noticeRequest = useRef(0);
  const pointer = useRef<{ id: number; x: number; y: number } | null>(null);

  useEffect(() => {
    const job = requestAnimationFrame(() => {
      const query = new URLSearchParams(location.search);
      const linked = ["frame", "a", "b"].some(key => query.has(key));
      let saved: (FrameRecipe | null)[] = [];
      try { saved = readStudio(localStorage.getItem(studioKey)); } catch {}
      const frame = parseFrameRecipe(query.get("frame")) ?? saved[0] ?? defaultRecipe;
      setScene(frame.scene);
      setSettings(frame);
      setPins({
        a: linked ? parseFrameRecipe(query.get("a")) : saved[1] ?? null,
        b: linked ? parseFrameRecipe(query.get("b")) : saved[2] ?? null,
      });
      if (linked && ["frame", "a", "b"].some(key => query.has(key) && !parseFrameRecipe(query.get(key)))) {
        setMessage(zh ? "链接里的部分设置无法读取，已打开可用的构图。" : "Some settings in the link could not be read. The available frames are open.");
      }
      setReady(true);
    });
    return () => {
      cancelAnimationFrame(job);
      closePrivatePhoto(privateUrl, importRequest);
    };
  }, [zh]);

  const selected = frameScenes[scene];
  const source = privateImage ?? selected;
  const src = privateImage?.url ?? selected.image;
  const alt = privateImage ? (zh ? "你导入的照片" : "Your imported photo") : selected.alt[locale];
  const crop = frameCrop(source, settings);
  const ratio = frameRatios[settings.ratio];
  const maxOutput = frameOutputSize(crop, settings.ratio, 2048);

  useEffect(() => {
    const image = sourceNode.current;
    if (!image || !image.complete || !image.naturalWidth || imageReady !== src) return;
    const job = requestAnimationFrame(() => {
      if (!edited.current || !original.current) return;
      try {
        drawFrame(edited.current, image, settings, 600);
        drawFrame(original.current, image, { ...settings, tone: "natural", exposure: 0 }, 600);
        edited.current.parentElement?.setAttribute("data-drawn", "");
      } catch {
        setMessage(zh ? "浏览器无法绘制这张照片。" : "This browser could not draw the photo.");
      }
    });
    return () => cancelAnimationFrame(job);
  }, [imageReady, settings, src, zh]);

  function persist(next: FrameRecipe, nextPins: Pins) {
    try {
      localStorage.setItem(studioKey, JSON.stringify([
        encodeFrameRecipe(next), nextPins.a && encodeFrameRecipe(nextPins.a), nextPins.b && encodeFrameRecipe(nextPins.b),
      ]));
    } catch {}
    const url = new URL(location.href);
    if (["frame", "a", "b"].some(key => url.searchParams.has(key))) {
      for (const key of ["frame", "a", "b"]) url.searchParams.delete(key);
      history.replaceState(history.state, "", url);
    }
  }

  function clearFeedback() {
    noticeRequest.current++;
    setMessage("");
    setShare("");
  }

  function edit(next: FrameSettings) {
    setSettings(next);
    if (share) clearFeedback();
    if (!privateImage) persist({ ...next, scene }, pins);
  }

  function choose(next: FrameRecipe) {
    closePrivatePhoto(privateUrl, importRequest);
    setPrivateImage(null);
    setScene(next.scene);
    editPublished(next);
  }

  function editPublished(next: FrameRecipe) {
    clearFeedback();
    setSettings(next);
    persist(next, pins);
  }

  async function importFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    const request = ++importRequest.current;
    clearFeedback();
    if (file.size > 16 * 1024 * 1024 || !["image/jpeg", "image/png", "image/webp", "image/avif"].includes(file.type)) {
      setMessage(zh ? "请选择 16 MB 以内的 JPEG、PNG、WebP 或 AVIF 照片。" : "Choose a JPEG, PNG, WebP or AVIF photo up to 16 MB.");
      return;
    }
    const url = URL.createObjectURL(file);
    try {
      const image = await loadFrameImage(url);
      if (request !== importRequest.current) {
        URL.revokeObjectURL(url);
        return;
      }
      const { naturalWidth: width, naturalHeight: height } = image;
      if (width < 64 || height < 64 || width * height > 40_000_000) {
        URL.revokeObjectURL(url);
        setMessage(zh ? "照片每边至少 64 像素，总像素不能超过 4000 万。" : "Use at least 64 pixels per edge and up to 40 million pixels total.");
        return;
      }
      if (privateUrl.current) URL.revokeObjectURL(privateUrl.current);
      privateUrl.current = url;
      setPrivateImage({ url, width, height, name: file.name });
      setSettings(defaultFrameSettings);
      setMessage(zh ? "照片已在本机打开。" : "Photo opened on this device.");
    } catch {
      URL.revokeObjectURL(url);
      if (request === importRequest.current) setMessage(zh ? "浏览器无法打开这张照片。" : "This browser could not open that photo.");
    }
  }

  function pointerCoordinates(event: PointerEvent<HTMLDivElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    return {
      x: (event.clientX - rect.left) * source.width / rect.width,
      y: (event.clientY - rect.top) * source.height / rect.height,
    };
  }

  function moveFrame(event: PointerEvent<HTMLDivElement>) {
    const drag = pointer.current;
    if (!drag || drag.id !== event.pointerId) return;
    const point = pointerCoordinates(event);
    edit({ ...settings,
      x: framePosition(point.x - drag.x, source.width - crop.width, settings.x),
      y: framePosition(point.y - drag.y, source.height - crop.height, settings.y),
    });
  }

  function startDrag(event: PointerEvent<HTMLDivElement>) {
    if (!ready || event.button !== 0 || pointer.current) return;
    const { x, y } = pointerCoordinates(event);
    const inside = x >= crop.left && x <= crop.left + crop.width && y >= crop.top && y <= crop.top + crop.height;
    pointer.current = { id: event.pointerId, x: inside ? x - crop.left : crop.width / 2, y: inside ? y - crop.top : crop.height / 2 };
    event.currentTarget.setPointerCapture(event.pointerId);
    moveFrame(event);
  }

  function pinFrame(slot: Pin) {
    if (privateImage) return;
    const next = { ...pins, [slot]: { ...settings, scene } };
    setPins(next);
    persist({ ...settings, scene }, next);
    clearFeedback();
    setMessage(zh ? `已固定构图 ${slot.toUpperCase()}。` : `Frame ${slot.toUpperCase()} pinned.`);
  }

  function shareSuffix() {
    const params = new URLSearchParams();
    params.set("frame", encodeFrameRecipe({ ...settings, scene }));
    for (const slot of ["a", "b"] as const) {
      const pinned = pins[slot];
      if (pinned) params.set(slot, encodeFrameRecipe(pinned));
    }
    return `?${params}#frame-editor`;
  }

  async function shareLink() {
    const job = ++noticeRequest.current;
    const url = new URL((zh ? "/zh" : "") + framePath + shareSuffix(), location.origin);
    setShare(url.href);
    try {
      await navigator.clipboard.writeText(url.href);
      if (job === noticeRequest.current) setMessage(zh ? "构图链接已复制。" : "Frame link copied.");
    } catch {
      if (job === noticeRequest.current) setMessage(zh ? "可以从下方复制链接。" : "Copy the link from the field below.");
    }
  }

  async function exportPng(sheet = false) {
    setBusy(true);
    try {
      const canvas = document.createElement("canvas");
      const downloadImage = sourceNode.current;
      if (sheet && pins.a && pins.b) {
        const frames = [pins.a, pins.b];
        const sources = await Promise.all(frames.map(frame => loadFrameImage(frameScenes[frame.scene].image)));
        const panels = frames.map((frame, index) => {
          const panel = document.createElement("canvas");
          drawFrame(panel, sources[index], frame, 1000);
          return panel;
        });
        canvas.width = 2100;
        canvas.height = Math.max(...panels.map(panel => panel.height)) + 160;
        const context = canvas.getContext("2d");
        if (!context) throw new Error("Canvas unavailable");
        context.fillStyle = "#17221e";
        context.fillRect(0, 0, canvas.width, canvas.height);
        panels.forEach((panel, index) => {
          const x = 30 + index * 1035;
          context.drawImage(panel, x + (1000 - panel.width) / 2, 90 + (canvas.height - 160 - panel.height) / 2);
          context.font = "600 27px system-ui";
          context.fillStyle = "#e4eed5";
          context.fillText(`${index === 0 ? "A" : "B"}  ${frameScenes[frames[index].scene].label[locale]}`, x + 18, 52, 950);
        });
      } else if (downloadImage?.complete && downloadImage.naturalWidth) {
        drawFrame(canvas, downloadImage, settings, 2048);
      } else {
        throw new Error("Image not ready");
      }
      const blob = await frameBlob(canvas);
      saveBrowserFile(blob, sheet ? "frame-studio-contact-sheet.png" : "frame-studio-crop.png", "image/png");
      setMessage(zh ? "PNG 已生成。" : "PNG ready.");
    } catch {
      setMessage(zh ? "无法导出图片，请重新加载照片后再试。" : "Could not export the image. Reload the photo and try again.");
    } finally {
      setBusy(false);
    }
  }

  const ranges = [
    { key: "zoom", label: zh ? "画框缩放" : "Crop zoom", min: 100, max: 250, unit: "%" },
    { key: "x", label: zh ? "水平移动" : "Horizontal position", min: 0, max: 100, unit: "%", fixed: source.width - crop.width < .01 },
    { key: "y", label: zh ? "垂直移动" : "Vertical position", min: 0, max: 100, unit: "%", fixed: source.height - crop.height < .01 },
    { key: "exposure", label: zh ? "亮度" : "Brightness", min: -35, max: 35, unit: "" },
  ] as const;

  const region: CSSProperties = {
    insetInlineStart: `${crop.left / source.width * 100}%`, insetBlockStart: `${crop.top / source.height * 100}%`,
    inlineSize: `${crop.width / source.width * 100}%`, blockSize: `${crop.height / source.height * 100}%`,
  };

  return <section id="frame-editor" className={styles.editor} aria-labelledby="frame-editor-title">
    <header className={styles.workspaceHeading}>
      <h2 id="frame-editor-title">{zh ? "取景工作台" : "Frame editor"}</h2>
      <label className={styles.importLabel}>{zh ? "导入本机照片" : "Open a local photo"}
        <input type="file" accept="image/jpeg,image/png,image/webp,image/avif" disabled={!ready || busy} onChange={importFile} />
      </label>
    </header>
    <ul className={styles.scenePicker} aria-label={zh ? "选一幅站内场景" : "Choose a scene"}>
      {frameSceneIds.map(id => <li key={id}><button type="button" disabled={!ready} aria-pressed={!privateImage && scene === id}
        onClick={() => choose({ scene: id, ...frameScenes[id].studies[0].settings })}>
        <Image src={frameScenes[id].thumb} alt="" width={120} height={72} unoptimized loading="lazy" />
        <span>{frameScenes[id].label[locale]}</span>
      </button></li>)}
    </ul>
    <div className={styles.editGrid}>
      <div className={styles.visuals}>
        <figure>
          <figcaption>{zh ? "原图与画框" : "Source and crop"} <span>{privateImage?.name ?? selected.label[locale]}</span></figcaption>
          <div className={styles.source} onPointerDown={startDrag} onPointerMove={moveFrame}
            onLostPointerCapture={() => { pointer.current = null; }} onPointerCancel={() => { pointer.current = null; }}
            style={{ aspectRatio: `${source.width} / ${source.height}`, "--photo-ratio": source.width / source.height } as CSSProperties}>
            <Image key={src} ref={sourceNode} src={src} alt={alt} width={source.width} height={source.height} unoptimized
              draggable={false} onLoad={() => setImageReady(src)} onError={() => setMessage(zh ? "图片加载失败。" : "Could not load the image.")} />
            <div className={styles.crop} style={region} data-guides={guides} aria-hidden="true" />
          </div>
        </figure>
        <figure>
          <figcaption>{zh ? "裁切预览" : "Crop preview"} <span>{maxOutput.width} × {maxOutput.height}</span></figcaption>
          <div className={styles.previewStage}>
            <div className={styles.previewImage} key={src} style={{ "--photo-ratio": ratio.width / ratio.height, "--split": `${split}%` } as CSSProperties}>
              <Image src={src} alt="" width={source.width} height={source.height} unoptimized />
              <canvas ref={edited} role="img" aria-label={zh ? "当前裁切与调色预览" : "Current crop and colour preview"} />
              <canvas ref={original} aria-hidden="true" />
            </div>
          </div>
          <label className={styles.reveal}><span>{zh ? "原色 / 调色" : "Original / graded"}</span>
            <input aria-label={zh ? "原色与调色分界" : "Original and graded divider"} type="range" min={0} max={100} disabled={!ready} value={split} onChange={event => setSplit(Number(event.target.value))} />
          </label>
        </figure>
      </div>
      <aside className={styles.controls} aria-label={zh ? "构图与调色设置" : "Crop and colour settings"}>
        <fieldset disabled={!ready}>
          <legend>{zh ? "画幅" : "Aspect ratio"}</legend>
          <div className={styles.ratios}>{Object.entries(frameRatios).map(([key, value]) =>
            <button type="button" key={key} aria-pressed={settings.ratio === key} onClick={() => edit({ ...settings, ratio: key as FrameSettings["ratio"] })}>{value.label}</button>)}</div>
        </fieldset>
        <div className={styles.ranges}>{ranges.map(item => <label key={item.key}>
          <span>{item.label} <output>{settings[item.key]}{item.unit}</output></span>
          <input type="range" aria-label={item.label} min={item.min} max={item.max} value={settings[item.key]} disabled={!ready || ("fixed" in item && item.fixed)}
            onChange={event => edit({ ...settings, [item.key]: Number(event.target.value) })} />
        </label>)}</div>
        <label className={styles.selectLabel}>{zh ? "色调" : "Tone"}
          <select value={settings.tone} disabled={!ready} onChange={event => edit({ ...settings, tone: event.target.value as FrameSettings["tone"] })}>
            {Object.entries(frameTones).map(([key, value]) => <option key={key} value={key}>{value.label[locale]}</option>)}
          </select>
        </label>
        <label className={styles.toggle}><input type="checkbox" checked={guides} onChange={event => setGuides(event.target.checked)} disabled={!ready} />{zh ? "显示三分线" : "Show thirds grid"}</label>
        {!privateImage && <fieldset disabled={!ready}>
          <legend>{zh ? "两种取景思路" : "Two ways to frame this scene"}</legend>
          <div className={styles.studyButtons}>{selected.studies.map(study => <button key={study.label.en} type="button" onClick={() => editPublished({ scene, ...study.settings })}>
            <strong>{study.label[locale]}</strong><small>{study.description[locale]}</small>
          </button>)}</div>
        </fieldset>}
        <div className={styles.actions}>
          <button type="button" disabled={!ready} onClick={() => edit(defaultFrameSettings)}>{zh ? "重置画框" : "Reset frame"}</button>
          <button type="button" disabled={!ready || busy || imageReady !== src} onClick={() => void exportPng()}>{zh ? "导出 PNG" : "Export PNG"}</button>
        </div>
        {privateImage ? <p>{zh ? "本机照片只在此设备上处理，可以直接导出 PNG。" : "Your photo is processed on this device. Export your edit as a PNG."}</p> : <div className={styles.actions}>
          <button type="button" disabled={!ready} onClick={() => pinFrame("a")}>{zh ? "固定为 A" : "Pin as A"}</button>
          <button type="button" disabled={!ready} onClick={() => pinFrame("b")}>{zh ? "固定为 B" : "Pin as B"}</button>
          <button type="button" disabled={!ready} onClick={() => void shareLink()}>{zh ? "分享构图" : "Share recipe"}</button>
          {ready && <LanguageLink href={(zh ? "" : "/zh") + framePath + shareSuffix()} zh={zh}>{zh ? "Edit in English" : "用中文继续"}</LanguageLink>}
        </div>}
        <p role="status" className={styles.status}>{message}</p>
        {share && <label className={styles.selectLabel}>{zh ? "构图链接" : "Frame link"}<input value={share} readOnly onFocus={event => event.currentTarget.select()} /></label>}
      </aside>
    </div>
    <section id="frame-comparison" className={styles.comparison} aria-labelledby="frame-comparison-title">
      <header className={styles.workspaceHeading}>
        <h2 id="frame-comparison-title">{zh ? "并排看两种构图" : "Two frames side by side"}</h2>
        <button type="button" disabled={!ready || busy || !pins.a || !pins.b} onClick={() => void exportPng(true)}>{zh ? "导出双联图" : "Export two-frame print"}</button>
      </header>
      <div className={styles.pinGrid}>{(["a", "b"] as const).map(slot => <PinPreview key={slot} pin={pins[slot]} slot={slot} locale={locale}
        onRestore={() => { const pin = pins[slot]; if (pin) { choose(pin); document.getElementById("frame-editor-title")?.scrollIntoView({ block: "start" }); } }} />)}</div>
    </section>
  </section>;
}
