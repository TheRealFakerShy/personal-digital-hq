export const editionArtIds = ["moonlit-catfish", "astral-lecturer", "manaward-scene", "type-only"] as const;
export const editionFormats = ["portrait", "square", "landscape"] as const;
export const editionLayouts = ["gallery", "panel", "split"] as const;
export const editionPalettes = ["paper", "midnight", "lagoon"] as const;
export type EditionArt = typeof editionArtIds[number];
export type EditionState = { art: EditionArt; format: typeof editionFormats[number]; layout: typeof editionLayouts[number]; palette: typeof editionPalettes[number]; fit: "contain" | "cover"; x: number; y: number; zoom: number };
export type EditionText = { title: string; caption: string };
export type EditionRecipe = { v: 1; state: EditionState; text: EditionText };
export type Rect = { x: number; y: number; width: number; height: number };
export const editionDimensions = { portrait: [900, 1200], square: [1080, 1080], landscape: [1600, 900] } as const;
export const editionColours = {
  paper: { background: "#f5efe3", ink: "#28251f", accent: "#85412f", muted: "#686153", mat: "#e8dfcf" },
  midnight: { background: "#101523", ink: "#f5f0e8", accent: "#cdb7ff", muted: "#bbc1d0", mat: "#1a2235" },
  lagoon: { background: "#103949", ink: "#f2f6ed", accent: "#a2ebd0", muted: "#c0d8da", mat: "#184c5e" },
} as const;
export const defaultEdition: EditionState = { art: "moonlit-catfish", format: "portrait", layout: "gallery", palette: "paper", fit: "contain", x: 50, y: 50, zoom: 10 };
export const editionPresets: EditionState[] = [defaultEdition, { ...defaultEdition, art: "astral-lecturer", format: "square", layout: "panel", palette: "midnight", fit: "cover", y: 0 }, { ...defaultEdition, art: "manaward-scene", format: "landscape", layout: "split", palette: "lagoon" }, { ...defaultEdition, art: "type-only", format: "square", layout: "gallery", palette: "midnight" }];
export function graphemes(text: string) {
  return typeof Intl.Segmenter === "function" ? Array.from(new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(text), s => s.segment) : Array.from(text);
}
export function validEditionText(text: unknown): text is EditionText {
  if (!text || typeof text !== "object") return false;
  const t = text as EditionText;
  return typeof t.title === "string" && typeof t.caption === "string" && t.title.trim().length > 0 && graphemes(t.title).length <= 64 && graphemes(t.caption).length <= 140 && !/[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/.test(t.title + t.caption);
}
export function validEdition(value: unknown): value is EditionState {
  if (!value || typeof value !== "object") return false;
  const s = value as EditionState;
  return editionArtIds.includes(s.art) && editionFormats.includes(s.format) && editionLayouts.includes(s.layout) && editionPalettes.includes(s.palette) && ["contain", "cover"].includes(s.fit) && [s.x, s.y].every(v => Number.isInteger(v) && v >= 0 && v <= 100) && Number.isInteger(s.zoom) && s.zoom >= 10 && s.zoom <= 20;
}
export function editionGeometry(state: EditionState) {
  const [width, height] = editionDimensions[state.format], margin = Math.round(Math.min(width, height) * .055);
  const footer = height - margin * .65;
  let image: Rect, text: Rect;
  if (state.layout === "split" && width > height) {
    image = { x: width * .41, y: margin, width: width * .59 - margin, height: height - margin * 2 };
    text = { x: margin, y: margin * 2, width: width * .41 - margin * 1.6, height: height - margin * 4 };
  } else {
    const imageBottom = height * (state.layout === "panel" ? .65 : .69);
    image = { x: margin, y: margin, width: width - margin * 2, height: imageBottom - margin };
    text = { x: margin, y: imageBottom + margin * .5, width: width - margin * 2, height: footer - imageBottom - margin * 1.5 };
  }
  return { width, height, margin, image, text, footer };
}
export function editionCrop(sourceWidth: number, sourceHeight: number, target: Rect, state: EditionState) {
  if (state.fit === "contain") {
    const scale = Math.min(target.width / sourceWidth, target.height / sourceHeight), width = sourceWidth * scale, height = sourceHeight * scale;
    return { sx: 0, sy: 0, sw: sourceWidth, sh: sourceHeight, dx: target.x + (target.width - width) / 2, dy: target.y + (target.height - height) / 2, dw: width, dh: height };
  }
  const scale = Math.max(target.width / sourceWidth, target.height / sourceHeight) * state.zoom / 10;
  const sw = target.width / scale, sh = target.height / scale;
  return { sx: Math.max(0, sourceWidth - sw) * state.x / 100, sy: Math.max(0, sourceHeight - sh) * state.y / 100, sw, sh, dx: target.x, dy: target.y, dw: target.width, dh: target.height };
}
/** Break at whitespace when possible and fall back to grapheme boundaries for long words/CJK. */
export function measuredLines(text: string, width: number, measure: (text: string) => number): string[] {
  const output: string[] = [];
  for (const paragraph of text.replace(/\r\n?/g, "\n").split("\n")) {
    let line = "";
    for (const char of graphemes(paragraph)) {
      const candidate = line + char;
      if (line && measure(candidate) > width) {
        const at = line.lastIndexOf(" ");
        if (at > line.length * .35) { output.push(line.slice(0, at).trimEnd()); line = line.slice(at + 1) + char; }
        else { output.push(line.trimEnd()); line = char.trimStart(); }
      } else line = candidate;
    }
    if (line || !paragraph) output.push(line.trimEnd());
  }
  return output;
}
export function editionHash(state: EditionState) { const { art, format, layout, palette, fit, x, y, zoom } = state; return "#edition=" + encodeURIComponent(JSON.stringify({ v: 1, art, format, layout, palette, fit, x, y, zoom })); }
export function readEditionHash(hash: string): EditionState | null {
  if (!hash.startsWith("#edition=") || hash.length > 1600) return null;
  try { const value = JSON.parse(decodeURIComponent(hash.slice(9))); if (value.v !== 1) return null; const { art, format, layout, palette, fit, x, y, zoom } = value; const state = { art, format, layout, palette, fit, x, y, zoom }; return validEdition(state) ? state : null; } catch { return null; }
}
export function editionRecipe(state: EditionState, text: EditionText) { return JSON.stringify({ v: 1, state, text }, null, 2); }
export function readEditionRecipe(raw: string): EditionRecipe | null {
  if (raw.length > 16000) return null;
  try { const r = JSON.parse(raw); if (r.v !== 1 || !validEdition(r.state) || !validEditionText(r.text)) return null; const state = readEditionHash(editionHash(r.state))!; return { v: 1, state, text: { title: r.text.title, caption: r.text.caption } }; } catch { return null; }
}
