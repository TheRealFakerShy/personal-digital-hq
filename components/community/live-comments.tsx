"use client";
import { useEffect, useRef, useState } from "react";
import type { WalineInstance } from "@waline/client";
import type { Locale } from "@/lib/site";

export function LiveComments({ path, server, locale }: { path: string; server: string; locale: Locale }) {
  const host = useRef<HTMLDivElement>(null), [status, setStatus] = useState<"loading" | "mounted" | "error">("loading"), [attempt, setAttempt] = useState(0);
  const zh = locale === "zh";
  useEffect(() => {
    let cancelled = false, instance: WalineInstance | null = null;
    import("@waline/client").then(({ init }) => {
      if (cancelled || !host.current) return;
      instance = init({ el: host.current, serverURL: server, path, lang: zh ? "zh-CN" : "en", dark: 'html[data-theme="dark"]', login: "force", meta: [], requiredMeta: [], emoji: false, search: false, imageUploader: false, highlighter: false, texRenderer: false, reaction: false, comment: false, pageview: false, wordLimit: [1, 1600], pageSize: 10 });
      if (!instance) throw new Error("Comment mount failed");
      setStatus("mounted");
    }).catch(() => { if (!cancelled) setStatus("error"); });
    return () => { cancelled = true; instance?.destroy(); };
  }, [path, server, zh, attempt]);
  return <div className="live-comments"><p role="status">{status === "loading" ? zh ? "正在载入评论界面…" : "Loading comments…" : status === "error" ? zh ? "评论界面未能载入，草稿仍可保留。" : "Comments could not load. Your draft remains available." : zh ? "评论界面已载入。登录后可提交；发布状态以服务端提示为准。" : "Comment interface loaded. Sign in to submit; the service will confirm publication status."}</p>{status === "error" ? <button type="button" onClick={() => { setStatus("loading"); setAttempt(value => value + 1); }}>{zh ? "重试载入" : "Retry loading"}</button> : null}<div className="waline-host" ref={host} /></div>;
}
