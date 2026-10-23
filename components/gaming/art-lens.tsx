"use client";
import Image from "next/image";
import { useId, useState, type CSSProperties } from "react";
import { artworks, artPath } from "@/lib/art-notebook";
import { artCrop, artStudies, studyLabel, type ArtworkId } from "@/lib/art-studies";
import type { Locale } from "@/lib/site";

export function ArtLens({ id, locale }: { id: ArtworkId; locale: Locale }) {
  const zh = locale === "zh", [pointIndex, setPointIndex] = useState(0), region = useId();
  const art = artworks.find(item => item.id === id)!, study = artStudies[id], point = study.points[pointIndex];
  return <section className="art-lens" aria-label={zh ? "画面细读" : "Close reading"}>
    <div className="art-lens-map"><Image src={artPath(id)} width={art.width} height={art.height} unoptimized alt={art[locale].alt}/>{study.points.map((item, i) => <button type="button" key={i} style={{ "--point-x": `${item.x}%`, "--point-y": `${item.y}%` } as CSSProperties} aria-label={studyLabel(id, locale, i)} aria-pressed={pointIndex === i} aria-controls={region} onClick={() => setPointIndex(i)}>{i + 1}</button>)}</div>
    <div className="art-lens-reading" id={region}><p className="art-lens-counter" role="status">{zh ? "当前局部" : "Selected detail"} / {studyLabel(id, locale, pointIndex)}</p><svg className="art-lens-crop" viewBox={artCrop(id, pointIndex)} preserveAspectRatio="xMidYMid slice" role="img" aria-label={`${art[locale].title} · ${point[locale].title}`}><image href={artPath(id)} width={art.width} height={art.height}/></svg><h3>{point[locale].title}</h3><p>{point[locale].body}</p></div>
    <div className="art-lens-points" role="group" aria-label={zh ? "选择画面细节" : "Choose a detail"}>{study.points.map((item, i) => <button type="button" key={i} aria-pressed={pointIndex === i} aria-controls={region} onClick={() => setPointIndex(i)}>{studyLabel(id, locale, i)}</button>)}</div>
  </section>;
}
