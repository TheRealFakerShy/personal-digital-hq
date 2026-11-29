import type { Locale } from "@/lib/site";

type Copy = Record<Locale, string>;

const copy = (en: string, zh: string): Copy => ({ en, zh });

export const framePath = "/life/frame-studio";
export const frameApi = "/api/frame-studio.json";
export const frameTitle = copy("City Frame Studio", "城市取景室");
export const frameDeck = copy(
  "Reframe five city and racing scenes, compare two edits, or bring a photo of your own.",
  "从城市街巷、夜港和赛道里选一幅场景，重新取景、调色，或带一张自己的照片来试。",
);

export const frameRatios = {
  "3x2": { width: 3, height: 2, label: "3:2" },
  "16x9": { width: 16, height: 9, label: "16:9" },
  "1x1": { width: 1, height: 1, label: "1:1" },
  "4x5": { width: 4, height: 5, label: "4:5" },
  "9x16": { width: 9, height: 16, label: "9:16" },
} as const;

export const frameTones = {
  natural: { label: copy("Natural", "原色"), contrast: 1, saturation: 1, bias: [0, 0, 0] },
  print: { label: copy("Soft print", "柔和印相"), contrast: .88, saturation: .81, bias: [7, 2, -5] },
  steel: { label: copy("Cool steel", "冷钢蓝"), contrast: 1.08, saturation: .73, bias: [-8, 0, 12] },
  noir: { label: copy("Silver print", "黑白银盐"), contrast: 1.18, saturation: 0, bias: [0, 0, 0] },
} as const;

export type FrameSettings = {
  ratio: keyof typeof frameRatios;
  tone: keyof typeof frameTones;
  zoom: number;
  x: number;
  y: number;
  exposure: number;
};

export type FrameRecipe = FrameSettings & { scene: FrameSceneId };
export type FrameBounds = { width: number; height: number };
export type FrameCrop = FrameBounds & { left: number; top: number };
type FrameStudy = { label: Copy; description: Copy; settings: FrameSettings };

function study(label: Copy, description: Copy, ratio: FrameSettings["ratio"], x: number, y: number, zoom: number, tone: FrameSettings["tone"] = "natural", exposure = 0): FrameStudy {
  return { label, description, settings: { ratio, x, y, zoom, tone, exposure } };
}

export const frameScenes = {
  crossing: {
    label: copy("Under the morning arcade", "晨光下的骑楼"),
    alt: copy("A cyclist and wet pavement beneath a concrete arcade in morning light", "清早的水泥廊柱、湿路与骑车人"),
    image: "/frame-studio/crossing.webp",
    thumb: "/frame-studio/crossing-thumb.webp",
    width: 1440, height: 960,
    href: "/explore/district",
    related: copy("Read the district through its walkways", "从步行路线进入街区设计台"),
    description: copy("On the left, the cyclist gives a sense of scale. On the right, the bright opening competes with the arcade's vanishing point.", "左边的骑车人给街道一个尺度。右边的亮处和廊柱的消失点，都能把视线拉过去。"),
    studies: [
      study(copy("The whole arcade", "顺着长廊看"), copy("Leave space for the cyclist and keep the repeating columns in view.", "让骑车人和反复出现的廊柱都留在画里。"), "16x9", 39, 63, 104),
      study(copy("Room for the light", "给晨光留地方"), copy("Shift the frame right until the lit pavement becomes the subject.", "把框向右移，让被照亮的地面成为主角。"), "4x5", 81, 79, 113, "print", 4),
    ],
  },
  platform: {
    label: copy("The evening platform", "夜雨站台"),
    alt: copy("A train platform with a warm clock, a distant umbrella and wet rails", "暖色的车站钟、远处的伞与雨后的铁轨"),
    image: "/frame-studio/platform.webp",
    thumb: "/frame-studio/platform-thumb.webp",
    width: 1440, height: 960,
    href: "/life/transit-lab",
    related: copy("See the interchange as a timed journey", "从站台走到换乘缓冲台"),
    description: copy("Three clues pull in different directions: the clock, the waiting passenger and the line the rails draw out of the frame.", "钟、等车的人、伸出画面的铁轨，分别把眼睛引向三个地方。"),
    studies: [
      study(copy("Wait under the clock", "在钟下等"), copy("Move toward the clock and let the canopy shape the top edge.", "把画框向钟移，让站台顶棚压住上边缘。"), "1x1", 16, 20, 116, "print", 5),
      study(copy("Follow the rails", "跟着铁轨走"), copy("Give the track a low edge and keep the waiting figure in the wider view.", "把铁轨留在下沿，同时用宽画幅保住等车的人。"), "16x9", 75, 80, 112, "steel", 5),
    ],
  },
  skyline: {
    label: copy("Singapore at blue hour", "新加坡入夜时"),
    alt: copy("The Marina Bay skyline and water at blue hour", "蓝调时刻的滨海湾天际线与水面"),
    image: "/covers/singapore-blue-hour.webp",
    thumb: "/covers/singapore-blue-hour-small.webp",
    width: 1440, height: 810,
    href: "/life/singapore",
    related: copy("Read the Singapore chapter", "读新加坡篇"),
    description: copy("The waterfront gives the buildings a baseline. Cut it back and the clouds take on more of the scene.", "水岸给楼群定了一条底线。少留一点水，云层就会在画里占得更重。"),
    studies: [
      study(copy("Across the bay", "隔着一湾水"), copy("Keep the full width and leave a little room for the reflections.", "保住天际线全宽，让倒影还有一点位置。"), "16x9", 50, 100, 100),
      study(copy("Against the clouds", "抬头看云"), copy("Move up and right for a tighter frame around the contrast between architecture and sky.", "取景向右上收紧，看楼和天怎么互相衬托。"), "4x5", 87, 21, 107, "steel", 8),
    ],
  },
  harbour: {
    label: copy("The last ferry booth", "末班船值班室"),
    alt: copy("An amber-lit dispatch booth in a blue harbour at night", "蓝黑色夜港里的琥珀色值班室"),
    image: "/covers/last-signal.webp",
    thumb: "/covers/last-signal-small.webp",
    width: 1200, height: 800,
    href: "/explore/last-signal",
    related: copy("Take over the night shift in Last Signal", "接手《末班信号》的夜班"),
    description: copy("A little amber rectangle carries most of the light. The wider view keeps its relationship to the water and the terminal roof.", "画面大半的光，都来自一个琥珀色小方格。取宽一点，就能看清它和水面、顶棚的关系。"),
    studies: [
      study(copy("Across the jetty", "隔着栈桥看"), copy("Keep the canopy and the dark space beside the illuminated booth.", "把顶棚和暖色窗边的暗部一起留下。"), "3x2", 50, 50, 100),
      study(copy("The lit window", "只留亮着的窗"), copy("Give the booth most of a vertical frame and leave the ground reflections along the bottom.", "把竖幅的大半给值班室，下方留一线地上的倒影。"), "9x16", 79, 73, 112, "print", 12),
    ],
  },
  race: {
    label: copy("A car at the corner", "弯中的赛车"),
    alt: copy("A race car at speed beneath the trackside lights", "赛道灯光下高速过弯的赛车"),
    image: "/covers/race-day.webp",
    thumb: "/covers/race-day-small.webp",
    width: 1440, height: 960,
    href: "/formula-1/telemetry",
    related: copy("Read a lap through its telemetry", "去 F1 遥测看一圈里的细节"),
    description: copy("A crop can either tell you where the car is going or make the bodywork take over the scene.", "裁切可以让人读出车要往哪儿走，也能收近，让车身接管整幅画。"),
    studies: [
      study(copy("Leave an exit", "把出弯留在画内"), copy("Leave track on either side of the car so the viewer can follow its motion.", "给车两侧留出赛道，让眼睛有路可以跟。"), "16x9", 50, 20, 103),
      study(copy("Watch the bodywork", "收近看车身"), copy("Move in, strip away colour and see what the brightest surfaces do.", "收近画面去掉颜色，再看最亮的是哪些面。"), "1x1", 87, 8, 134, "noir", 5),
    ],
  },
} as const;

export type FrameSceneId = keyof typeof frameScenes;
export const frameSceneIds = Object.keys(frameScenes) as FrameSceneId[];

export const defaultFrameSettings: FrameSettings = { ratio: "3x2", tone: "natural", zoom: 100, x: 50, y: 50, exposure: 0 };
export const defaultRecipe: FrameRecipe = { scene: "crossing", ...frameScenes.crossing.studies[0].settings };

const clamp = (value: number, lower: number, upper: number) => Math.min(upper, Math.max(lower, value));

export function frameCrop(source: FrameBounds, settings: FrameSettings): FrameCrop {
  const ratio = frameRatios[settings.ratio].width / frameRatios[settings.ratio].height;
  const zoom = settings.zoom / 100;
  const width = Math.min(source.width, source.height * ratio) / zoom;
  const height = width / ratio;
  return {
    width, height,
    left: (source.width - width) * settings.x / 100,
    top: (source.height - height) * settings.y / 100,
  };
}

export function frameOutputSize(crop: FrameBounds, ratioId: FrameSettings["ratio"], longest: number): FrameBounds {
  const ratio = frameRatios[ratioId];
  const unit = Math.max(1, Math.floor(Math.min(crop.width / ratio.width, crop.height / ratio.height, longest / Math.max(ratio.width, ratio.height)) + .000001));
  return { width: unit * ratio.width, height: unit * ratio.height };
}

export function framePosition(point: number, available: number, whenFixed: number) {
  return available > .01 ? Math.round(clamp(point / available * 100, 0, 100)) : whenFixed;
}

export function gradeFramePixels(pixels: Uint8ClampedArray, settings: FrameSettings) {
  const { contrast, saturation, bias } = frameTones[settings.tone];
  const exposure = 2 ** (settings.exposure / 50);
  if (settings.tone === "natural" && settings.exposure === 0) return;
  const slope = contrast * exposure;
  const midpoint = 128 * (1 - contrast);
  for (let i = 0; i < pixels.length; i += 4) {
    const r = pixels[i], g = pixels[i + 1], b = pixels[i + 2];
    const luminance = .2126 * r + .7152 * g + .0722 * b;
    const base = luminance * (1 - saturation);
    pixels[i] = (base + r * saturation) * slope + midpoint + bias[0];
    pixels[i + 1] = (base + g * saturation) * slope + midpoint + bias[1];
    pixels[i + 2] = (base + b * saturation) * slope + midpoint + bias[2];
  }
}

export function encodeFrameRecipe(recipe: FrameRecipe): string {
  return [1, recipe.scene, recipe.ratio, recipe.tone, recipe.zoom, recipe.x, recipe.y, recipe.exposure].join(".");
}

export function parseFrameRecipe(value: string | null): FrameRecipe | null {
  if (!value || value.length > 75) return null;
  const parts = value.split(".");
  if (parts.length !== 8) return null;
  const [version, scene, ratio, tone, ...numbers] = parts;
  if (version !== "1" || !Object.hasOwn(frameScenes, scene) || !Object.hasOwn(frameRatios, ratio) || !Object.hasOwn(frameTones, tone)) return null;
  if (!numbers.every(number => /^-?\d{1,3}$/.test(number))) return null;
  const [zoom, x, y, exposure] = numbers.map(Number);
  if (zoom < 100 || zoom > 250 || x < 0 || x > 100 || y < 0 || y > 100 || Math.abs(exposure) > 35) return null;
  return { scene: scene as FrameSceneId, ratio: ratio as FrameSettings["ratio"], tone: tone as FrameSettings["tone"], zoom, x, y, exposure };
}
