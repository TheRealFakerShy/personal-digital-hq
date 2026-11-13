import type { Locale } from "./site";

export const builderPath = "/explore/route-builder";
export const stopLimit = 8;

export const routePresets = [
  { id: "race", en: ["A race weekend, three ways", "Call a qualifying release, carry the grid into a race, then compare how a different pit window changes a stint."], zh: ["一个周末，三种赛车视角", "先决定排位何时放车，再把起跑位带进正赛。最后到轮胎节奏沙盘，单独比较进站早晚的影响。"], stops: ["qualifying-desk", "race-weekend", "stint-studio"] },
  { id: "city", en: ["A walk through three scales", "Start with a Singapore walk, compare the original greenway figures, then measure a patch of shade before and after building a canopy."], zh: ["从脚下的小路，到街区的影子", "先读新加坡的步行札记，再看康奈尔绿道原图，最后动手比较一座连廊会为步道多遮多少米。"], stops: ["note-singapore-on-foot", "urban-systems", "shade-studio"] },
  { id: "chance", en: ["Before the next bite", "Read the Skyfrond catch, replay a failed setup, and finish by planning which real game windows to attend."], zh: ["下一口之前，先做什么", "从碧空之心的钓获经历出发，在实验台回放一次空窗，再去鱼皇时钟排下一次出钓。"], stops: ["windows", "fishing-window-lab", "fish"] },
  { id: "delivery", en: ["Can someone else build it?", "Trace a request to an acceptance test, arrange the dependencies, and inspect how the Cornell service plan tracks progress."], zh: ["交出去，别人能接着做吗", "先把一句需求写成可验收的规则，再排列任务依赖，最后翻开康奈尔的服务项目，看进展怎么交接。"], stops: ["requirements", "project-loom", "service-planning"] },
  { id: "making", en: ["Make a line, a loop and a cover", "Draw a path with light, turn a four-bar pattern into sound, and lay out a cover for an edition of your own."], zh: ["画一束光，编一段声音，做一张封面", "用镜面和玻璃画光路，再编四小节音乐，最后到装帧工坊做一张自己的封面。"], stops: ["light-studio", "mix-room", "edition-atelier"] },
  { id: "study", en: ["From a study desk to a decision", "Find a question in the Learning Atlas, inspect the OCBC proposal, then compare complete offers with different priorities."], zh: ["从求学问题，走到一份提案", "在求学地图挑一个问题，沿着它读 OCBC 的试点提案，再到谈判工作台对照两份完整报价。"], stops: ["learning-atlas", "ocbc", "offer-studio"] },
] as const;

export function readStops(search: string, allowed: ReadonlySet<string>) {
  const raw = new URLSearchParams(search).get("stops");
  const candidates = raw === null ? routePresets[0].stops : raw.length <= 1024 ? raw.split(",") : [];
  return [...new Set(candidates.filter(id => allowed.has(id)))].slice(0, stopLimit);
}

export function routeSearch(stops: readonly string[]) {
  return "?" + new URLSearchParams({ stops: stops.join(",") });
}

export function routeStopHref(prefix: string, href: string, stops: readonly string[], index: number) {
  const [address, fragment] = href.split("#", 2);
  const [path, search] = address.split("?", 2);
  const params = new URLSearchParams(search);
  params.set("customRoute", stops.join(","));
  params.set("routeStop", String(index));
  return prefix + path + "?" + params + (fragment ? "#" + fragment : "");
}

export function preserveRouteSearch(next: string, current: string) {
  const existing = new URLSearchParams(current);
  const route = existing.get("customRoute");
  const index = existing.get("routeStop");
  if (!route || route.length > 1024 || index === null || !/^[0-7]$/.test(index)) return next;
  const params = new URLSearchParams(next);
  params.set("customRoute", route);
  params.set("routeStop", index);
  return "?" + params;
}

export function routeMarkdown(stops: readonly { title: string; href: string; description: string }[], locale: Locale) {
  const escape = (value: string) => value.replace(/[\\[\]<>*_]/g, "\\$&");
  return [
    locale === "zh" ? "# 我的站内路线" : "# My site route",
    "",
    ...stops.flatMap(({ title, href, description }, index) => [
      `${index + 1}. [${escape(title)}](<${href}>)`,
      `   ${escape(description)}`,
      "",
    ]),
  ].join("\n");
}
