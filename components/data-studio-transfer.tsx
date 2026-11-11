"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { writeDataTransfer, type DataTransfer } from "@/lib/data-studio-transfer";
import type { Locale } from "@/lib/site";

export function SendToDataStudio({ locale, disabled, dataset }: {
  locale: Locale;
  disabled?: boolean;
  dataset: () => DataTransfer;
}) {
  const zh = locale === "zh";
  const router = useRouter();
  const [failed, setFailed] = useState(false);
  return <>
    <button type="button" disabled={disabled} onClick={() => {
      try {
        const id = writeDataTransfer(dataset());
        setFailed(false);
        router.push(`${zh ? "/zh" : ""}/explore/data-studio?transfer=${id}#data-lab-title`);
      } catch {
        setFailed(true);
      }
    }}>{zh ? "送到数据画室" : "Open in Data Studio"}</button>
    {failed ? <span role="status">{zh ? "无法传送数据，可先导出 CSV 再导入画室。" : "Transfer unavailable. Export the CSV and import it in Data Studio."}</span> : null}
  </>;
}
