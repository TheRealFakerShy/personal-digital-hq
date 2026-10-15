export const ownerTimeZone = "Asia/Singapore";

export function offsetMinutes(date: Date, timeZone: string) {
  const parts = new Intl.DateTimeFormat("en-GB", { timeZone, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23" }).formatToParts(date);
  const n = (type: string) => Number(parts.find(p => p.type === type)?.value);
  return Math.round((Date.UTC(n("year"), n("month") - 1, n("day"), n("hour"), n("minute"), n("second")) - Math.floor(date.getTime() / 1000) * 1000) / 60000);
}

export function utcLabel(minutes: number) {
  const abs = Math.abs(minutes);
  return `UTC${minutes < 0 ? "−" : "+"}${String(Math.floor(abs / 60)).padStart(2, "0")}:${String(abs % 60).padStart(2, "0")}`;
}

export function timeDifference(minutes: number, zh: boolean) {
  if (!minutes) return zh ? "此刻，我们的时钟同步。" : "Our clocks are in sync.";
  const n = Math.abs(minutes), h = Math.floor(n / 60), m = n % 60;
  const duration = zh ? `${h ? `${h} 小时` : ""}${m ? ` ${m} 分钟` : ""}`.trim() : `${h ? `${h} h` : ""}${m ? ` ${m} min` : ""}`.trim();
  return zh ? `你的时间比参考时钟${minutes > 0 ? "快" : "慢"} ${duration}。` : `Your clock is ${duration} ${minutes > 0 ? "ahead of" : "behind"} the reference clock.`;
}
