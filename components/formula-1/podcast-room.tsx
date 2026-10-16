"use client";

import { useState, useSyncExternalStore } from "react";
import type { Locale } from "@/lib/site";

const episode = "https://podcasts.apple.com/us/podcast/inside-the-f1-pit-lane-with-bernie-collins/id1683133020?i=1000677022318";
const subscribe = () => () => {};
const yes = () => true;
const no = () => false;

export function PodcastRoom({ locale }: { locale: Locale }) {
  const zh = locale === "zh";
  const ready = useSyncExternalStore(subscribe, yes, no);
  const [open, setOpen] = useState(false);
  return <aside className="podcast-room" aria-labelledby="podcast-title"><div className="podcast-wave" aria-hidden="true">{Array.from({ length: 19 }, (_, i) => <i key={i} style={{ height: `${20 + ((i * 17) % 65)}%` }} />)}</div><div><p className="eyebrow">F1 EXPLAINS / 15 NOV 2024 / EN</p><h2 id="podcast-title">{zh ? "听见进站通道里的决策。" : "Hear the decisions behind the pit wall."}</h2><p>{zh ? "F1 官方播客：前阿斯顿·马丁车队策略主管 Bernie Collins 讲解进站通道、车队工作区与策略。英语音频；适合把实验中的数字与真实工作联系起来。" : "An official F1 podcast with former Aston Martin Head of Race Strategy Bernie Collins, on the pit lane and the decisions made there. A companion to the experiment, in English."}</p><div className="podcast-actions"><button type="button" disabled={!ready} onClick={() => setOpen(value => !value)}>{open ? zh ? "关闭播放器" : "Close player" : zh ? "加载站内播放器" : "Load the player"} <span aria-hidden="true">{open ? "×" : "▷"}</span></button><a href={episode} target="_blank" rel="noopener noreferrer">{zh ? "在 Apple Podcasts 打开" : "Open on Apple Podcasts"} ↗<span className="sr-only">{zh ? "（新标签页）" : " (new tab)"}</span></a></div><p className="podcast-notice">{zh ? "点击后才连接 Apple 的外部播放器；不会自动播放。若网络阻止嵌入，请使用外部链接，或下方的 F1 官方节目介绍。" : "Loads Apple’s external player only on request; no autoplay. If the embed is blocked, use the episode link or the official F1 introduction below."}</p></div>{open && <iframe className="podcast-frame" src={episode.replace("podcasts.apple.com", "embed.podcasts.apple.com")} title={zh ? "F1 官方英语播客：走进进站通道" : "F1 Explains: Inside the F1 Pit Lane (English)"} allow="encrypted-media" referrerPolicy="no-referrer" loading="lazy" />}</aside>;
}
