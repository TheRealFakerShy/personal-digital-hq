"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { saveBrowserFile } from "@/lib/browser-download";
import { beatPosition, firstPair, pairStops, pairs, parallelChangeEvent, parallelHash, parallelPath, readParallelHash, selectedBeat, stories, type PairState, type ParallelStory, type StoryId } from "@/lib/parallel-stories";
import type { Locale } from "@/lib/site";
import { useHydrated } from "@/lib/use-hydrated";
import styles from "./parallel-stories.module.css";

const storyIds = Object.keys(stories) as StoryId[];

function Screen({ id, side, state, locale, ready, onStory, onSeek }: {
  id: StoryId; side: "left" | "right"; state: PairState; locale: Locale; ready: boolean;
  onStory: (id: StoryId) => void; onSeek: (position: number) => void;
}) {
  const zh = locale === "zh";
  const story: ParallelStory = stories[id];
  const index = selectedBeat(story, state.progress, state.mode);
  const frame = story.beats[index];
  const artwork = frame.art ?? story.art;
  const prefix = zh ? "/zh" : "";
  const suffix = side === "left" ? "a" : "b";
  const heading = zh ? (side === "left" ? "左幕" : "右幕") : (side === "left" ? "Left screen" : "Right screen");

  return <section className={styles.screen} data-topic={story.topic} aria-labelledby={`parallel-${suffix}-title`}>
    <div className={styles.selectStrip}>
      <label htmlFor={`parallel-story-${suffix}`}>{heading}</label>
      <select id={`parallel-story-${suffix}`} value={id} disabled={!ready} onChange={event => onStory(event.target.value as StoryId)}>
        {storyIds.map(storyId => <option key={storyId} value={storyId}>{stories[storyId].title[locale]}</option>)}
      </select>
    </div>
    <div className={styles.projection} key={id + index} data-story={id}>
      <div className={styles.picture} aria-hidden="true">
        {artwork && <Image src={artwork.src} width={artwork.width} height={artwork.height} alt="" sizes="(max-width: 48rem) 100vw, 50vw" unoptimized />}
      </div>
      <div className={styles.caption}>
        <p>{story.title[locale]}</p>
        <h3 id={`parallel-${suffix}-title`}>{frame.title[locale]}</h3>
      </div>
    </div>
    <div className={styles.scene}>
      <p>{frame.text[locale]}</p>
      <Link href={prefix + frame.link} prefetch={false}>{zh ? "打开这一段原作" : "Open this part of the source"}</Link>
    </div>
    <div className={styles.chapters} aria-label={zh ? heading + "章节" : heading + " chapters"} role="group">
      {story.beats.map((chapter, i) => <button type="button" key={chapter.at} disabled={!ready}
        aria-current={index === i ? "step" : undefined} onClick={() => onSeek(beatPosition(story, chapter.at, state.mode))}>
        {chapter.title[locale]}
      </button>)}
    </div>
  </section>;
}

function comparisonNotes(state: PairState, locale: Locale, origin: string) {
  const prefix = locale === "zh" ? "/zh" : "";
  const matched = pairs.find(pair => pair.left === state.left && pair.right === state.right || pair.right === state.left && pair.left === state.right);
  const parts = [`# ${locale === "zh" ? "双幕放映室" : "Parallel Stories"}`, origin + prefix + parallelPath + parallelHash(state)];
  if (matched) parts.push(matched.note[locale]);
  for (const id of [state.left, state.right]) {
    const story: ParallelStory = stories[id];
    parts.push("## " + story.title[locale], story.intro[locale]);
    story.beats.forEach(frame => parts.push("### " + frame.title[locale], frame.text[locale], origin + prefix + frame.link));
  }
  return parts.join("\n\n") + "\n";
}

export function ParallelStories({ locale }: { locale: Locale }) {
  const zh = locale === "zh";
  const ready = useHydrated();
  const [state, setState] = useState<PairState>(firstPair);
  const [playing, setPlaying] = useState(false);
  const [shared, setShared] = useState("");
  const [copied, setCopied] = useState(false);
  const { left, right, mode, progress } = state;
  const matches = pairs.find(pair => pair.left === left && pair.right === right || pair.right === left && pair.left === right);
  const stops = pairStops(state);
  const currentFrames = [left, right].map(id => stories[id].beats[selectedBeat(stories[id], progress, mode)]);

  useEffect(() => {
    function restore() {
      const decoded = readParallelHash(location.hash);
      if (decoded) setState(decoded);
      setPlaying(false);
      setShared("");
      setCopied(false);
    }
    function hide() { if (document.hidden) setPlaying(false); }
    const frame = requestAnimationFrame(restore);
    window.addEventListener("hashchange", restore);
    document.addEventListener("visibilitychange", hide);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("hashchange", restore);
      document.removeEventListener("visibilitychange", hide);
    };
  }, []);

  useEffect(() => {
    if (!playing) return;
    const next = pairStops(state).find(stop => stop > state.progress) ?? 100;
    const timer = window.setTimeout(() => {
      const updated = { ...state, progress: next };
      setState(updated);
      window.history.replaceState(window.history.state, "", parallelHash(updated));
      window.dispatchEvent(new Event(parallelChangeEvent));
      if (next === 100) setPlaying(false);
    }, 4800);
    return () => window.clearTimeout(timer);
  }, [playing, state]);

  function update(next: PairState) {
    setPlaying(false);
    setShared("");
    setCopied(false);
    setState(next);
    window.history.replaceState(window.history.state, "", parallelHash(next));
    window.dispatchEvent(new Event(parallelChangeEvent));
  }

  function setStory(side: "left" | "right", id: StoryId) {
    const other = side === "left" ? "right" : "left";
    update({ ...state, [side]: id, [other]: state[other] === id ? state[side] : state[other] });
  }

  function seek(position: number) { update({ ...state, progress: position }); }

  function togglePlay() {
    if (playing) {
      setPlaying(false);
      return;
    }
    setShared("");
    setCopied(false);
    if (progress === 100) update({ ...state, progress: 0 });
    setPlaying(true);
  }

  async function share() {
    const url = new URL(location.href);
    url.hash = parallelHash(state);
    setShared(url.href);
    setCopied(false);
    try {
      await navigator.clipboard.writeText(url.href);
      setCopied(true);
    } catch {
      // The full URL remains selectable in the link field.
    }
  }

  return <section id="parallel-player" className={styles.player} aria-labelledby="parallel-pairs">
    <div className={styles.pairsHead}><h2 id="parallel-pairs">{zh ? "选一组放映" : "Choose a double feature"}</h2>
      <div className={styles.pairs} role="group" aria-label={zh ? "精选对照" : "Curated pairings"}>
        {pairs.map(pair => <button key={pair.id} type="button" disabled={!ready} aria-pressed={matches?.id === pair.id}
          onClick={() => update({ left: pair.left, right: pair.right, mode, progress: 0 })}>{pair.title[locale]}</button>)}
      </div>
      {matches && <p>{matches.note[locale]}</p>}
    </div>
    <div className={styles.deck}>
      <div className={styles.controlBar}>
        <div className={styles.controls}>
          <div className={styles.transport} role="group" aria-label={zh ? "放映控制" : "Playback controls"}>
            <button type="button" disabled={!ready || progress === 0} onClick={() => seek(stops.findLast(stop => stop < progress) ?? 0)}>{zh ? "上一幕" : "Previous scene"}</button>
            <button className={styles.play} type="button" disabled={!ready} onClick={togglePlay}>{playing ? (zh ? "暂停" : "Pause") : (zh ? "连播" : "Play")}</button>
            <button type="button" disabled={!ready || progress === 100} onClick={() => seek(stops.find(stop => stop > progress) ?? 100)}>{zh ? "下一幕" : "Next scene"}</button>
          </div>
          <div className={styles.settings}>
            <select aria-label={zh ? "对照方式" : "Alignment"} value={mode} disabled={!ready} onChange={event => update({ ...state, mode: event.target.value as PairState["mode"] })}>
              <option value="turn">{zh ? "对齐转折" : "Align turning points"}</option>
              <option value="pace">{zh ? "按各自进度" : "Follow each story’s pace"}</option>
            </select>
            <button type="button" disabled={!ready} onClick={() => update({ ...state, left: right, right: left })}>{zh ? "交换两幕" : "Swap screens"}</button>
          </div>
        </div>
        <div className={styles.scrubber}>
          <label htmlFor="parallel-progress">{zh ? "共同时间线" : "Shared timeline"} <output>{progress}%</output></label>
          <input id="parallel-progress" type="range" min={0} max={100} value={progress} disabled={!ready} onChange={event => seek(Number(event.target.value))} />
          <span className={styles.midpoint} aria-hidden="true">{mode === "turn" ? (zh ? "转折" : "Turning points") : "50%"}</span>
        </div>
        {ready && <div className={styles.mobileFrames} aria-hidden="true">
          {currentFrames.map((frame, index) => <span key={index === 0 ? "left" : "right"}>{frame.title[locale]}</span>)}
        </div>}
      </div>
      <div className={styles.screens}>
        <Screen id={left} side="left" state={state} locale={locale} ready={ready} onStory={id => setStory("left", id)} onSeek={seek} />
        <Screen id={right} side="right" state={state} locale={locale} ready={ready} onStory={id => setStory("right", id)} onSeek={seek} />
      </div>
    </div>
    <div className={styles.share}>
      <button type="button" className={styles.play} disabled={!ready} onClick={share}>{zh ? "分享当前一幕" : "Share this frame"}</button>
      <button type="button" disabled={!ready} onClick={() => saveBrowserFile(comparisonNotes(state, locale, location.origin), `parallel-${left}-${right}.md`, "text/markdown;charset=utf-8")}>{zh ? "下载双幕笔记" : "Download comparison notes"}</button>
      {shared && <label>{copied ? (zh ? "链接已复制" : "Link copied") : (zh ? "复制这条链接" : "Copy this link")} <input readOnly value={shared} onFocus={event => event.currentTarget.select()} /></label>}
    </div>
  </section>;
}
