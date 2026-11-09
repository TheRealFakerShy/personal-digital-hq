import { editionColours, editionCrop, editionGeometry, measuredLines, type EditionState, type EditionText } from "./edition-atelier";

function fitText(context: CanvasRenderingContext2D, text: string, width: number, height: number, maxSize: number, weight: number) {
  let size = maxSize, lines: string[] = [];
  for (; size >= 12; size--) {
    context.font = `${weight} ${size}px system-ui, sans-serif`;
    lines = measuredLines(text, width, value => context.measureText(value).width);
    if (lines.length * size * 1.2 <= height && lines.every(line => context.measureText(line).width <= width + .5)) break;
  }
  return { size: Math.max(12, size), lines };
}

/** Preview and PNG use the same drawing function; guides are deliberately preview-only. */
export function drawEdition(canvas: HTMLCanvasElement, state: EditionState, text: EditionText, image: HTMLImageElement | null, density: 1 | 2, guides = false) {
  const g = editionGeometry(state), palette = editionColours[state.palette];
  canvas.width = g.width * density; canvas.height = g.height * density;
  const ctx = canvas.getContext("2d"); if (!ctx) throw Error("canvas-context");
  ctx.scale(density, density); ctx.fillStyle = palette.background; ctx.fillRect(0, 0, g.width, g.height);
  ctx.fillStyle = palette.mat; ctx.fillRect(g.image.x, g.image.y, g.image.width, g.image.height);
  if (image) {
    const crop = editionCrop(image.naturalWidth, image.naturalHeight, g.image, state);
    ctx.save(); ctx.beginPath(); ctx.rect(g.image.x, g.image.y, g.image.width, g.image.height); ctx.clip();
    ctx.drawImage(image, crop.sx, crop.sy, crop.sw, crop.sh, crop.dx, crop.dy, crop.dw, crop.dh); ctx.restore();
  } else {
    ctx.strokeStyle = palette.accent; ctx.lineWidth = 2; ctx.globalAlpha = .35;
    for (let i = 1; i <= 5; i++) { ctx.beginPath(); ctx.arc(g.image.x + g.image.width / 2, g.image.y + g.image.height / 2, Math.min(g.image.width, g.image.height) * i / 12, 0, Math.PI * 2); ctx.stroke(); }
    ctx.globalAlpha = 1; ctx.fillStyle = palette.ink; ctx.font = `800 ${Math.round(Math.min(g.image.width, g.image.height) * .25)}px system-ui, sans-serif`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("LJL", g.image.x + g.image.width / 2, g.image.y + g.image.height / 2); ctx.textAlign = "left";
  }
  if (state.layout === "panel") { const top = g.text.y - g.margin * .2; ctx.fillStyle = palette.mat; ctx.fillRect(g.margin * .6, top, g.width - g.margin * 1.2, g.footer - 25 - top); }
  ctx.strokeStyle = palette.accent; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(g.text.x, g.text.y); ctx.lineTo(g.text.x + Math.min(100, g.text.width * .2), g.text.y); ctx.stroke();
  ctx.textBaseline = "top"; ctx.fillStyle = palette.muted; ctx.font = "600 15px system-ui, sans-serif";
  ctx.fillText("LJL / EDITION ATELIER", g.text.x, g.text.y + 14);
  const titleTop = g.text.y + 43, titleHeight = g.text.height * .52;
  const title = fitText(ctx, text.title.replace(/\s+/gu, " ").trim(), g.text.width, titleHeight, state.format === "landscape" ? 64 : 52, 750);
  ctx.font = `750 ${title.size}px system-ui, sans-serif`; ctx.fillStyle = palette.ink;
  title.lines.forEach((line, i) => ctx.fillText(line, g.text.x, titleTop + i * title.size * 1.2));
  const captionTop = titleTop + title.lines.length * title.size * 1.2 + 14;
  const caption = fitText(ctx, text.caption.replace(/\s+/gu, " ").trim(), g.text.width, Math.max(12, g.footer - 25 - captionTop), 24, 400);
  ctx.font = `400 ${caption.size}px system-ui, sans-serif`; ctx.fillStyle = palette.muted;
  caption.lines.forEach((line, i) => ctx.fillText(line, g.text.x, captionTop + i * caption.size * 1.2));
  ctx.font = "500 13px system-ui, sans-serif"; ctx.fillStyle = palette.muted; ctx.textBaseline = "bottom";
  const credit = state.art === "type-only" ? "RONALDOLI.COM / LJL / EDITION ATELIER" : "RONALDOLI.COM / AI-ASSISTED FAN ART / FFXIV © SQUARE ENIX";
  ctx.fillText(credit, g.margin, g.footer, g.width - g.margin * 2);
  if (guides) { ctx.save(); ctx.strokeStyle = palette.accent; ctx.lineWidth = 2; ctx.setLineDash([8, 6]); ctx.strokeRect(g.margin, g.margin, g.width - g.margin * 2, g.height - g.margin * 2); ctx.beginPath(); ctx.moveTo(g.image.x + g.image.width / 2, g.image.y); ctx.lineTo(g.image.x + g.image.width / 2, g.image.y + g.image.height); ctx.moveTo(g.image.x, g.image.y + g.image.height / 2); ctx.lineTo(g.image.x + g.image.width, g.image.y + g.image.height / 2); ctx.stroke(); ctx.restore(); }
  return { width: canvas.width, height: canvas.height, titleLines: title.lines.length, captionLines: caption.lines.length, textBottom: captionTop + caption.lines.length * caption.size * 1.2, safeBottom: g.footer - 25 };
}

export async function editionPng(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) => canvas.toBlob(blob => blob ? resolve(blob) : reject(Error("png-encode")), "image/png"));
}
