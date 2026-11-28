"use client";

import Link from "next/link";
import { useState } from "react";
import { deskAnchor, deskPath, snapshotKey, type Snapshot } from "@/lib/experiment-record";
import { addEntries } from "@/lib/experiment-store";
import type { Locale } from "@/lib/site";
import styles from "./experiment-desk.module.css";

export function CaptureExperiment({ setup, locale, ready }: { setup: Snapshot; locale: Locale; ready: boolean }) {
  const zh = locale === "zh";
  const [status, setStatus] = useState<{ text: string; key: string }>();
  const [pending, setPending] = useState(false);
  const key = snapshotKey(setup);
  const href = (zh ? "/zh" : "") + deskPath + "?right=" + encodeURIComponent(key) + "#" + deskAnchor;
  async function capture() {
    setPending(true);
    const { state } = await addEntries([{ setup, note: "" }]);
    const messages = {
      saved: zh ? "已存入本机。" : "Saved on this device.",
      unchanged: zh ? "这份配置已保存。" : "This setup is already saved.",
      full: zh ? "本机档案已满。" : "The local notebook is full.",
      unavailable: zh ? "本机无法保存，可直接带到对照台。" : "Local storage is unavailable. You can still open the comparison.",
    };
    setStatus({ text: messages[state], key });
    setPending(false);
  }
  return <span className={styles.capture}>
    <button type="button" disabled={!ready || pending} onClick={capture}>{zh ? "存到实验对照台" : "Save to Experiment Desk"}</button>
    {status?.key === key && <><span role="status">{status.text}</span><Link href={href}>{zh ? "带这份记录去对照" : "Compare this run"}</Link></>}
  </span>;
}
