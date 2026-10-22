"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef, useState } from "react";
import { commentLimit, discussionPath } from "@/lib/community";
import { commentServer } from "@/lib/community-config";
import { removeCommentDraft, saveCommentDraft, useCommentDrafts } from "@/lib/comment-drafts";
import type { Locale } from "@/lib/site";
import { LiveComments } from "./live-comments";

function Discussion({ path, locale }: { path: string; locale: Locale }) {
  const zh = locale === "zh", prefix = zh ? "/zh" : "", { drafts, ready } = useCommentDrafts(), saved = drafts.find(draft => draft.path === path);
  const [text, setText] = useState(""), [notice, setNotice] = useState(""), [fallback, setFallback] = useState(""), [live, setLive] = useState(false), request = useRef(0);
  const edited = () => { request.current++; setNotice(""); setFallback(""); };
  async function copy() {
    const id = ++request.current; setFallback("");
    try { await navigator.clipboard.writeText(text); if (id === request.current) setNotice(zh ? "草稿已复制。" : "Draft copied."); }
    catch { if (id === request.current) { setFallback(text); setNotice(zh ? "可在下方手动复制。" : "Copy manually below."); } }
  }
  return <section className="comment-section" id="comments" aria-labelledby="comments-title" data-discussion-path={path}>
    <header><div><p className="eyebrow">{zh ? "读完之后 / 接着聊" : "AFTER READING / THE CONVERSATION"}</p><h2 id="comments-title">{zh ? "你会怎样看？" : "What would you add?"}</h2></div><Link href={`${prefix}/account`}>{zh ? "账户与阅读空间" : "Account & reading space"} ↗</Link></header>
    <div className="comment-intro"><p>{zh ? "欢迎补充经历、提出问题，或指出需要勘误的地方。中英文页面共用这一篇的讨论。" : "Add an experience, ask a question or point out a correction. Both language editions share this article’s discussion."}</p>
    <p className="community-status">{commentServer ? zh ? "评论服务已配置，点击后连接；内容发布需要登录。" : "A comment service is configured. Connect below; signing in is required to publish." : zh ? "评论服务尚未开放。可以先写下想法，暂存在本机，或通过联系页发给我。" : "Public comments are not open yet. Keep a draft on this device, or send your thoughts through the contact page."}</p>
    </div><div className="comment-console"><details className="comment-draft"><summary>{zh ? "写一份本机草稿" : "Write a local draft"}{saved ? <span>{zh ? "有已存草稿" : "Saved draft available"}</span> : null}</summary><p>{zh ? "点击“暂存本机”才会保存。共用设备上请在离开前清除；草稿不会自动发布。" : "Only “Save on this device” stores the draft. Clear it on shared devices; it is not published automatically."}</p><label htmlFor="comment-draft-text">{zh ? "想说的话" : "Your thoughts"}</label><textarea id="comment-draft-text" maxLength={commentLimit} value={text} onChange={event => { edited(); setText(event.target.value); }} disabled={!ready} /><small>{text.length} / {commentLimit}</small>
      <div className="community-actions"><button type="button" disabled={!ready || !text.trim()} onClick={() => { edited(); const result = saveCommentDraft(path, text); setNotice(!result.ok ? zh ? "请先填写草稿。" : "Write a draft first." : result.persisted ? zh ? "已暂存到此浏览器。" : "Saved in this browser." : zh ? "浏览器不允许保存，草稿仅保留在当前页面会话。" : "Storage is unavailable; the draft lasts for this page session."); }}>{zh ? "暂存本机" : "Save on this device"}</button><button type="button" disabled={!ready || !saved} onClick={() => { edited(); if (saved) setText(saved.text); }}>{zh ? "恢复已存草稿" : "Restore saved draft"}</button><button type="button" disabled={!ready || !text.trim()} onClick={() => void copy()}>{zh ? "复制草稿" : "Copy draft"}</button><button type="button" disabled={!ready || (!saved && !text)} onClick={() => { edited(); setText(""); const persisted = removeCommentDraft(path); setNotice(persisted ? zh ? "本篇草稿已清除。" : "This draft is cleared." : zh ? "当前会话已清除；浏览器存储不可写，请检查设备中的旧副本。" : "Cleared in this session; storage is not writable, so check for an older copy on the device."); }}>{zh ? "清除本篇草稿" : "Clear this draft"}</button></div>
      <p role="status">{notice}</p>{fallback ? <label>{zh ? "手动复制草稿" : "Copy your draft manually"}<textarea readOnly value={fallback} onFocus={event => event.target.select()} /></label> : null}</details>
    {commentServer ? live ? <LiveComments path={path} server={commentServer} locale={locale} /> : <button className="community-connect" type="button" disabled={!ready} onClick={() => setLive(true)}>{zh ? "连接并打开评论" : "Connect and open comments"} ↗</button> : <Link className="community-contact" href={`${prefix}/contact#inquiry-desk`}>{zh ? "从联系页发给我" : "Send it through the contact page"} ↗</Link>}
    </div><noscript><p>{zh ? "评论与草稿需要 JavaScript；文章及联系页仍可阅读。" : "Comments and drafts need JavaScript; the article and contact page remain readable."}</p></noscript>
  </section>;
}
export function PageDiscussion({ locale }: { locale: Locale }) { const path = discussionPath(usePathname()); return path ? <Discussion key={path} path={path} locale={locale} /> : null; }
