"use client";
import { useEffect, useRef, useState } from "react";
import { feedHref } from "@/lib/note-feeds";
import { useHydrated } from "@/lib/use-hydrated";
import type { Locale } from "@/lib/site";
export function CopyFeed({ locale }: { locale: Locale }) {
  const zh = locale === "zh", ready = useHydrated(), [message, setMessage] = useState(""), [fallback, setFallback] = useState(false), sequence = useRef(0), url = feedHref(locale);
  useEffect(() => () => { sequence.current++; }, [locale]);
  async function copy() { const request = ++sequence.current; setMessage(""); setFallback(false); try { await navigator.clipboard.writeText(url); if (request === sequence.current) setMessage(zh ? "中文订阅地址已复制，可以粘贴到阅读器中。" : "English feed address copied. Paste it into your reader."); } catch { if (request === sequence.current) { setFallback(true); setMessage(zh ? "请选中下方地址，手动复制。" : "Select and copy the address below."); } } }
  return <div className="feed-copy"><button type="button" disabled={!ready} onClick={() => void copy()}>{zh ? "复制中文 RSS 地址" : "Copy English RSS address"} ↗</button><p role="status">{message}</p>{fallback ? <label>{zh ? "中文 RSS 订阅地址" : "English RSS feed address"}<input readOnly value={url} onFocus={event => event.target.select()}/></label> : null}</div>;
}
