import { contourGrid, contourSpacing, inks, terrainStudies, type Ink, type TerrainStudy } from "./contour-studies";

export const coastOffset = 25;
export const terrainExtent = { widthMetres: 5000, heightMetres: 3600 };
export const contourLimits = { water: [-130, 260], relief: [50, 160], seed: [1, 999] } as const;

export type TerrainRecipe = {
  study: TerrainStudy;
  seed: number;
  water: number;
  spacing: (typeof contourSpacing)[number];
  relief: number;
  ink: Ink;
  comparison: boolean;
};
export type Point = readonly [number, number];
export type Segment = readonly [Point, Point];
export type TerrainField = { width: number; height: number; values: Float32Array; lowest: number; highest: number };
export type Contour = { elevation: number; segments: Segment[] };

function recipeFields(recipe: TerrainRecipe) {
  return { study: recipe.study.id, seed: recipe.seed, water: recipe.water, spacing: recipe.spacing, relief: recipe.relief, ink: recipe.ink, comparison: recipe.comparison };
}

function fromFields(fields: Record<string, unknown>): TerrainRecipe {
  const study = terrainStudies.find(item => item.id === fields.study) ?? terrainStudies[0];
  const bound = (key: keyof typeof contourLimits, fallback: number) => {
    const value = fields[key];
    const number = typeof value === "number" ? value : typeof value === "string" && /^-?\d{1,4}$/.test(value) ? Number(value) : NaN;
    const [min, max] = contourLimits[key];
    return Number.isInteger(number) ? Math.max(min, Math.min(max, number)) : fallback;
  };
  return {
    study,
    seed: bound("seed", study.seed), water: bound("water", study.water), relief: bound("relief", 100),
    spacing: contourSpacing.find(step => String(step) === String(fields.spacing)) ?? study.spacing,
    ink: typeof fields.ink === "string" && Object.hasOwn(inks, fields.ink) ? fields.ink as Ink : study.ink,
    comparison: fields.comparison === true || fields.comparison === "1",
  };
}

export function readContour(search: string) {
  return fromFields(Object.fromEntries(new URLSearchParams(search)));
}

export function contourQuery(recipe: TerrainRecipe) {
  const fields = recipeFields(recipe);
  const params = new URLSearchParams({ study: fields.study });
  if (fields.seed !== recipe.study.seed) params.set("seed", String(fields.seed));
  if (fields.water !== recipe.study.water) params.set("water", String(fields.water));
  if (fields.spacing !== recipe.study.spacing) params.set("spacing", String(fields.spacing));
  if (fields.relief !== 100) params.set("relief", String(fields.relief));
  if (fields.ink !== recipe.study.ink) params.set("ink", fields.ink);
  if (fields.comparison) params.set("comparison", "1");
  return "?" + params.toString();
}

export function contourDocument(recipe: TerrainRecipe) {
  return { version: 1, ...recipeFields(recipe) };
}

export function readContourDocument(text: string) {
  if (text.length > 4096) return null;
  try {
    const input: unknown = JSON.parse(text);
    if (!input || typeof input !== "object" || !("version" in input) || input.version !== 1) return null;
    const fields = input as Record<string, unknown>;
    const recipe = fromFields(fields);
    return Object.entries(recipeFields(recipe)).every(([key, value]) => fields[key] === value) ? recipe : null;
  } catch {
    return null;
  }
}

function terrainNoise(x: number, y: number, seed: number) {
  return Math.sin(14 * x + 8 * y + seed * 1.987) * .58
    + Math.sin(26 * x - 13 * y + seed * .717) * .25
    + Math.sin(38 * y + 17 * x + seed * 2.351) * .17;
}

export function buildField(study: TerrainStudy, seed: number, relief: number): TerrainField {
  const { width, height } = contourGrid;
  const values = new Float32Array(width * height);
  let lowest = Infinity;
  let highest = -Infinity;
  const shapes = study.hills.map(([x, y, sx, sy, gain, angle], index) => ({
    x: x + .028 * (Math.sin(seed * .73 + index) - Math.sin(study.seed * .73 + index)),
    y: y + .025 * (Math.cos(seed * .85 - index) - Math.cos(study.seed * .85 - index)),
    sx, sy, gain, cos: Math.cos(angle), sin: Math.sin(angle),
  }));
  for (let row = 0; row < height; row++) {
    const y = row / (height - 1);
    for (let column = 0; column < width; column++) {
      const x = column / (width - 1);
      let elevation = study.height + (x - .5) * study.tilt[0] + (y - .5) * study.tilt[1];
      for (const shape of shapes) {
        const dx = x - shape.x;
        const dy = y - shape.y;
        const across = (shape.cos * dx - shape.sin * dy) / shape.sx;
        const along = (shape.sin * dx + shape.cos * dy) / shape.sy;
        elevation += shape.gain * Math.exp(-.5 * (across * across + along * along));
      }
      elevation = (elevation + study.texture * terrainNoise(x, y, seed)) * relief / 100;
      const value = values[row * width + column] = Math.fround(elevation);
      lowest = Math.min(lowest, value);
      highest = Math.max(highest, value);
    }
  }
  return { width, height, values, lowest, highest };
}

export function elevationAt(field: TerrainField, x: number, y: number) {
  const { width, height, values } = field;
  const column = Math.min(1, Math.max(0, x)) * (width - 1);
  const row = Math.min(1, Math.max(0, y)) * (height - 1);
  const left = Math.min(width - 2, Math.floor(column));
  const top = Math.min(height - 2, Math.floor(row));
  const dx = column - left;
  const dy = row - top;
  const offset = top * width + left;
  return (values[offset] * (1 - dx) + values[offset + 1] * dx) * (1 - dy)
    + (values[offset + width] * (1 - dx) + values[offset + width + 1] * dx) * dy;
}

export function surveyPoint(field: TerrainField, x: number, y: number) {
  const x1 = Math.max(0, x - .012);
  const x2 = Math.min(1, x + .012);
  const y1 = Math.max(0, y - .012);
  const y2 = Math.min(1, y + .012);
  const dx = (elevationAt(field, x2, y) - elevationAt(field, x1, y)) / ((x2 - x1) * terrainExtent.widthMetres);
  const dy = (elevationAt(field, x, y2) - elevationAt(field, x, y1)) / ((y2 - y1) * terrainExtent.heightMetres);
  return { altitude: elevationAt(field, x, y), slope: Math.atan(Math.hypot(dx, dy)) * 180 / Math.PI };
}

export function traceContour(field: TerrainField, elevation: number): Contour {
  const { width, height, values } = field;
  const segments: Segment[] = [];
  for (let row = 0; row < height - 1; row++) {
    for (let column = 0; column < width - 1; column++) {
      const index = row * width + column;
      const a = values[index] - elevation;
      const b = values[index + 1] - elevation;
      const c = values[index + width + 1] - elevation;
      const d = values[index + width] - elevation;
      const edges: Point[] = [];
      if ((a >= 0) !== (b >= 0)) edges.push([(column + a / (a - b)) / (width - 1), row / (height - 1)]);
      if ((b >= 0) !== (c >= 0)) edges.push([(column + 1) / (width - 1), (row + b / (b - c)) / (height - 1)]);
      if ((d >= 0) !== (c >= 0)) edges.push([(column + d / (d - c)) / (width - 1), (row + 1) / (height - 1)]);
      if ((a >= 0) !== (d >= 0)) edges.push([column / (width - 1), (row + a / (a - d)) / (height - 1)]);
      if (edges.length === 2) segments.push([edges[0], edges[1]]);
      else if (edges.length === 4) {
        // In a saddle, evaluate the bilinear crossing so shared edges stay connected.
        if (a * c - b * d >= 0) segments.push([edges[0], edges[1]], [edges[2], edges[3]]);
        else segments.push([edges[0], edges[3]], [edges[1], edges[2]]);
      }
    }
  }
  return { elevation, segments };
}

export function landCover(field: TerrainField, water: number) {
  const width = field.width - 1;
  const height = field.height - 1;
  const cells = new Uint8Array(width * height);
  let land = 0;
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
    if (elevationAt(field, (x + .5) / width, (y + .5) / height) >= water) {
      cells[y * width + x] = 1;
      land++;
    }
  }
  let masses = 0;
  for (let index = 0; index < cells.length; index++) {
    if (!cells[index]) continue;
    const stack = [index];
    cells[index] = 0;
    let size = 0;
    while (stack.length) {
      const i = stack.pop()!;
      const x = i % width;
      const y = Math.floor(i / width);
      size++;
      for (const next of [x > 0 ? i - 1 : -1, x < width - 1 ? i + 1 : -1, y > 0 ? i - width : -1, y < height - 1 ? i + width : -1]) {
        if (cells[next]) {
          cells[next] = 0;
          stack.push(next);
        }
      }
    }
    if (size >= 8) masses++;
  }
  return { land: land / cells.length, masses };
}

export function buildDrawing(field: TerrainField, water: number, spacing: number, comparison: boolean) {
  const contours = [];
  for (let elevation = Math.ceil(Math.max(water, field.lowest) / spacing) * spacing; elevation <= field.highest; elevation += spacing) {
    if (elevation === water) continue;
    const line = traceContour(field, elevation);
    if (line.segments.length) contours.push(line);
  }
  return {
    field, water, contours, shore: traceContour(field, water), cover: landCover(field, water),
    alternate: comparison ? { shore: traceContour(field, water + coastOffset), cover: landCover(field, water + coastOffset) } : undefined,
  };
}
export type TerrainDrawing = ReturnType<typeof buildDrawing>;
