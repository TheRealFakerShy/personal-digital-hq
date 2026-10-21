import { windowFish } from "@/lib/fishing-windows";
import type { SessionPlan } from "@/lib/fishing-session";
import type { Locale } from "@/lib/site";
const text = (value: string) => value.replace(/\\/g,"\\\\").replace(/\r?\n/g,"\\n").replace(/;/g,"\\;").replace(/,/g,"\\,");
function fold(line: string) { let row = "", size = 0; const result: string[] = []; for (const character of line) { const bytes = new TextEncoder().encode(character).length; if (size + bytes > 75) { result.push(row); row = " "; size = 1; } row += character; size += bytes; } return [...result,row].join("\r\n"); }
export function sessionCalendar(plan: SessionPlan, now: number, locale: Locale) {
  if (!Number.isFinite(now) || now < 0) return null;
  const visits = plan.visits.filter(visit => visit.prepare > now); if (!visits.length) return null;
  const zh = locale === "zh", stamp = (ms: number) => new Date(ms).toISOString().replace(/[-:]/g,"").replace(/\.\d{3}/,"");
  const lines = ["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//Ronaldo Li//Fishing Session//EN","CALSCALE:GREGORIAN", ...visits.flatMap(visit => {
    const fish = windowFish.find(fish => fish.id === visit.fish)!, name = zh ? fish.zh : fish.name, guide = `https://fish.ffmomola.com/#/wiki/fishing/spot/${fish.spotId}/fish/${fish.id}`;
    return ["BEGIN:VEVENT", `UID:trip-${fish.id}-${visit.prepare}-${visit.start}-${visit.end}@ronaldoli.com`, `DTSTAMP:${stamp(now)}`, `DTSTART:${stamp(visit.prepare)}`, `DTEND:${stamp(visit.end)}`, `SUMMARY:${text((zh ? "出钓安排 · " : "Fishing plan · ") + name)}`, `LOCATION:${text(zh ? fish.spotZh : fish.spot)}`, `DESCRIPTION:${text([zh ? "个人选择的准备与尝试时段；不是整个鱼窗。" : "Chosen preparation and attempt slot, not the full fish window.", `${zh ? "开始尝试" : "Attempt begins"}: ${new Date(visit.start).toISOString()}`, `${zh ? "准备/转场" : "Preparation/transfer"}: ${plan.config.buffer} min`, zh ? "请核对鱼识、饵料与国服版本；环境条件不保证钓获。" : "Check intuition, bait and the CN client version; environmental eligibility does not guarantee a catch.", guide].join("\n"))}`, `URL:${guide}`, "END:VEVENT"];
  }), "END:VCALENDAR"];
  return lines.map(fold).join("\r\n") + "\r\n";
}
