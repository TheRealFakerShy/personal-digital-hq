"use client";

import Image from "next/image";
import { useRef, type MouseEvent } from "react";

export function ScreenshotViewer({ src, alt, label, closeLabel, originalLabel, priority, width = 1440, height = 1000 }: {
  src: string; alt: string; label: string; closeLabel: string; originalLabel: string; priority: boolean; width?: number; height?: number;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  function open(event: MouseEvent<HTMLAnchorElement>) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || !dialog.current?.showModal) return;
    event.preventDefault();
    dialog.current.showModal();
  }
  return <>
    <a className="kopi-screen-link" href={src} onClick={open} aria-label={`${label}: ${alt}`}>
      <Image src={src} alt={alt} width={width} height={height} priority={priority} unoptimized />
      <span className="kopi-screen-zoom">{label} <b aria-hidden="true">＋</b></span>
    </a>
    <dialog className="kopi-lightbox" ref={dialog} aria-label={alt} onClick={(event) => { if (event.target === event.currentTarget) event.currentTarget.close(); }}>
      <div className="kopi-lightbox__toolbar"><a href={src} target="_blank" rel="noreferrer">{originalLabel} ↗</a><button type="button" onClick={() => dialog.current?.close()} autoFocus>{closeLabel} ×</button></div>
      <Image src={src} alt={alt} width={width} height={height} unoptimized />
    </dialog>
  </>;
}
