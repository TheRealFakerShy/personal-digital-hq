import { inks, posterSize } from "./contour-studies";
import { coastOffset, elevationAt, type Contour, type TerrainDrawing, type TerrainRecipe } from "./contour-terrain";

type Palette = (typeof inks)[keyof typeof inks];

function rgb(color: string) {
  const value = Number.parseInt(color.slice(1), 16);
  return [value >> 16, (value >> 8) & 255, value & 255];
}

export function terrainWash(drawing: TerrainDrawing, palette: Palette) {
  const canvas = document.createElement("canvas");
  canvas.width = 356;
  canvas.height = 260;
  const context = canvas.getContext("2d");
  if (!context) return canvas;
  const wash = context.createImageData(canvas.width, canvas.height);
  const low = rgb(palette.low);
  const high = rgb(palette.high);
  const sea = rgb(palette.water);
  const { field, water } = drawing;
  const amplitude = Math.max(1, field.highest - water);
  for (let y = 0; y < canvas.height; y++) {
    for (let x = 0; x < canvas.width; x++) {
      const px = x / (canvas.width - 1);
      const py = y / (canvas.height - 1);
      const elevation = elevationAt(field, px, py);
      const j = (x + y * canvas.width) * 4;
      const grain = ((Math.imul(x + 31, y * 131 + 197) ^ Math.imul(y + 36, x * 71 + 17)) & 15) / 15 - .5;
      if (elevation < water) {
        const depth = Math.min(1, (water - elevation) / 120);
        const shimmer = (Math.sin(x * .085 + y * .21) + Math.sin(x * .15 - y * .27)) * (1 - depth * .6);
        for (let channel = 0; channel < 3; channel++) wash.data[j + channel] = sea[channel] + (1 - depth) * 12 + shimmer + grain * 5;
      } else {
        const height = Math.sqrt(Math.min(1, (elevation - water) / amplitude));
        const slope = Math.max(-12, Math.min(12, (elevation - elevationAt(field, px - .004, py - .006)) * 1.4));
        for (let channel = 0; channel < 3; channel++) wash.data[j + channel] = low[channel] * (1 - height) + high[channel] * height + slope + grain * 6;
      }
      wash.data[j + 3] = 255;
    }
  }
  context.putImageData(wash, 0, 0);
  return canvas;
}

function stroke(context: CanvasRenderingContext2D, contour: Contour, width: number, height: number) {
  context.beginPath();
  for (const [start, end] of contour.segments) {
    context.moveTo(start[0] * width, start[1] * height);
    context.lineTo(end[0] * width, end[1] * height);
  }
  context.stroke();
}

export function printMap(canvas: HTMLCanvasElement, drawing: TerrainDrawing, palette: Palette, wash: HTMLCanvasElement, visible: number) {
  const context = canvas.getContext("2d");
  if (!context) return;
  const { width, height } = canvas;
  const unit = width / 890;
  context.drawImage(wash, 0, 0, width, height);
  context.save();
  context.lineCap = "round";
  context.strokeStyle = palette.line;
  drawing.contours.slice(0, visible).forEach((line, index) => {
    context.globalAlpha = index % 4 === 3 ? .86 : .56;
    context.lineWidth = (index % 4 === 3 ? 1.3 : .8) * unit;
    stroke(context, line, width, height);
  });
  context.globalAlpha = 1;
  context.strokeStyle = palette.shore;
  context.lineWidth = 1.65 * unit;
  stroke(context, drawing.shore, width, height);
  if (drawing.alternate) {
    context.strokeStyle = palette.future;
    context.lineWidth = 2.45 * unit;
    // Draw a wider continuous shoreline so it remains legible at thumbnail scale.
    stroke(context, drawing.alternate.shore, width, height);
  }
  context.restore();
}

export async function printPoster(recipe: TerrainRecipe, drawing: TerrainDrawing, title: string, caption: string) {
  const canvas = document.createElement("canvas");
  canvas.width = posterSize.width;
  canvas.height = posterSize.height;
  const context = canvas.getContext("2d");
  if (!context) return null;
  const palette = inks[recipe.ink];
  const map = document.createElement("canvas");
  map.width = 1440;
  map.height = 1037;
  printMap(map, drawing, palette, terrainWash(drawing, palette), drawing.contours.length);
  context.fillStyle = palette.paper;
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(map, 80, 54);
  context.fillStyle = palette.type;
  context.font = "650 58px system-ui, sans-serif";
  context.textBaseline = "top";
  context.fillText(title, 80, 1100, 1440);
  context.font = "500 26px system-ui, sans-serif";
  context.fillText(caption, 82, 1184, 1440);
  return new Promise<Blob | null>(resolve => canvas.toBlob(resolve, "image/png"));
}

export function posterCaption(recipe: TerrainRecipe, zh: boolean) {
  const comparison = recipe.comparison ? ` · +${coastOffset} m ${zh ? "岸线" : "shoreline"}` : "";
  return zh ? `水位 ${recipe.water} m · 等高距 ${recipe.spacing} m · 地势 ${recipe.relief}% · 配方 ${recipe.seed}${comparison}`
    : `Waterline ${recipe.water} m · Interval ${recipe.spacing} m · Relief ${recipe.relief}% · Seed ${recipe.seed}${comparison}`;
}
