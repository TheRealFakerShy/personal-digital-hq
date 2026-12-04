import type { Locale } from "@/lib/site";

type Copy = Record<Locale, string>;
const copy = (en: string, zh: string): Copy => ({ en, zh });
export const foundryPath = "/life/form-foundry";
export const foundryTitle = copy("Form Foundry", "形态铸造室");
export const foundryDescription = copy("Turn a small set of coordinates into a form you can hold in view. Shape, light, compare and export six mathematical objects.", "让一组坐标长成立体形态。调节、布光、剖切、并排比较，再把六种数学形体带到模型软件里。");
export type Vec3 = [number, number, number];
export type FormRecipe = { form: number; fullness: number; stretch: number; ripple: number; detail: number };
export type FoundryView = { yaw: number; pitch: number; zoom: number; palette: number; light: number; wire: boolean; ortho: boolean; slice: boolean; cut: number };
export type FoundryScene = { recipe: FormRecipe; view: FoundryView; pinned: FormRecipe | null };
export type FormMesh = {
  vertices: Vec3[]; faces: [number, number, number][]; normals: Vec3[]; edges: [number, number][];
  bounds: { min: Vec3; max: Vec3; size: Vec3; center: Vec3; radius: number };
  area: number; volume: number; closed: boolean; euler: number;
};
export const foundryPalettes = [
  { name: copy("Lagoon", "浅海"), rgb: [.43, .82, .76], hex: "#6ed1c2" },
  { name: copy("Copper", "暖铜"), rgb: [.88, .56, .38], hex: "#e08f61" },
  { name: copy("Cobalt", "钴蓝"), rgb: [.39, .57, .94], hex: "#6391f0" },
  { name: copy("Porcelain", "瓷白"), rgb: [.9, .88, .82], hex: "#e6e0d1" },
];
export const foundryForms = [
  { id: "ring", title: copy("A continuous ring", "连续的圆环"), brief: copy("A circular centreline carries a circular tube. Stretch it and inspect the opening from above and from the side.", "让一条圆形中心线带着圆截面绕行。拉伸之后，从顶面和侧面分别看中间的孔。"), question: copy("How does a thicker tube change the inner opening and enclosed volume?", "管身变厚时，中间的孔和包围的体积怎样改变？"), genus: 1 },
  { id: "pebble", title: copy("A soft pebble", "柔软的卵石"), brief: copy("Signed powers round or pinch a sphere. At fullness 100, stretch 100 and ripple 0, it returns to a sphere of radius 1.25.", "对球面坐标做带符号的幂变换，让轮廓收拢或舒展。饱满度 100、拉伸 100、起伏 0 时，它回到半径 1.25 的球。"), question: copy("Which view best reveals the difference between a rounded corner and a sphere?", "从哪个角度，最容易看出圆角形体与球的区别？"), genus: 0 },
  { id: "lantern", title: copy("A ribbed lantern", "有棱的灯笼"), brief: copy("Six ribs repeat around a closed shell. Latitude controls the ends, while the outline swells around the middle.", "六条棱绕封闭外壳重复排列。纬向坐标收住两端，轮廓在中间舒展开来。"), question: copy("Pin the first version, then increase the ripple. Where does the silhouette change most?", "固定第一版，再增加起伏。轮廓变化最明显的地方在哪里？"), genus: 0 },
  { id: "ripple", title: copy("A rippled globe", "起伏的球壳"), brief: copy("Bands and a threefold variation share one surface. A section view makes the changing profile easier to read.", "环带与三向变化共用一张曲面。打开剖切，更容易看清轮廓怎样逐层变化。"), question: copy("Does adding more triangles change the design or refine its approximation?", "三角面变多，是设计变了，还是对同一曲面的近似变细了？"), genus: 0 },
  { id: "knot", title: copy("A trefoil passage", "三叶结的通道"), brief: copy("A small tube follows a closed trefoil centreline. Rotate it slowly to trace where the strands pass over and under.", "让细管沿闭合的三叶结中心线前进。慢慢转动，追踪几段管身怎样上下穿行。"), question: copy("Can a single view show the whole route of the tube?", "一个视角，能不能看清细管走过的整条路线？"), genus: 1 },
  { id: "loop", title: copy("A turning loop", "转身的环带"), brief: copy("An elliptical tube turns twice around a rising and falling loop. Direction and cross-section work together.", "椭圆截面绕着高低起伏的闭环转动两周。朝向与截面，共同决定表面的转折。"), question: copy("Compare the shaded form with its wireframe. Which part explains the twist?", "对照着色表面和线框，哪一部分最能解释它的扭转？"), genus: 1 },
];
export const initialForm: FormRecipe = { form: 0, fullness: 100, stretch: 100, ripple: 0, detail: 1 };
export function formPreset(form: number, detail = 1): FormRecipe { return { ...initialForm, form, detail, ripple: form === 2 ? 8 : form === 3 ? 18 : 0, stretch: form === 2 ? 120 : 100 }; }
export const initialFoundryView: FoundryView = { yaw: 35, pitch: -20, zoom: 100, palette: 0, light: 45, wire: false, ortho: false, slice: false, cut: 0 };
export const formLevels = [24, 48, 72];
export const sub3 = (a: Vec3, b: Vec3): Vec3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const cross3 = (a: Vec3, b: Vec3): Vec3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const dot3 = (a: Vec3, b: Vec3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export function unit3(a: Vec3): Vec3 { const d = Math.hypot(...a); return d > 1e-14 ? [a[0] / d, a[1] / d, a[2] / d] : [0, 1, 0]; }
const addScaled = (c: Vec3, a: Vec3, x: number, b: Vec3, y: number): Vec3 => [c[0] + a[0] * x + b[0] * y, c[1] + a[1] * x + b[1] * y, c[2] + a[2] * x + b[2] * y];
const tau = Math.PI * 2;
function knotPoint(t: number): Vec3 { const r = 1.2 + .44 * Math.cos(3 * t); return [r * Math.cos(2 * t), .48 * Math.sin(3 * t), r * Math.sin(2 * t)]; }
function tubePoint(recipe: FormRecipe, u: number, v: number): Vec3 {
  const f = recipe.fullness / 100, s = recipe.stretch / 100, ripple = recipe.ripple / 100;
  if (recipe.form === 0) {
    const r = .52 * f * (1 + ripple * .6 * Math.cos(5 * u));
    return [(1.7 + r * Math.cos(v)) * Math.cos(u), r * Math.sin(v) * s, (1.7 + r * Math.cos(v)) * Math.sin(u)];
  }
  if (recipe.form === 4) {
    const h = .0001, c = knotPoint(u), before = knotPoint(u - h), after = knotPoint(u + h);
    const t = unit3(sub3(after, before)), acceleration: Vec3 = [after[0] + before[0] - 2 * c[0], after[1] + before[1] - 2 * c[1], after[2] + before[2] - 2 * c[2]];
    const projection = dot3(acceleration, t), n = unit3([acceleration[0] - t[0] * projection, acceleration[1] - t[1] * projection, acceleration[2] - t[2] * projection]), b = unit3(cross3(t, n));
    const r = .2 * f * (1 + ripple * Math.cos(6 * u)), p = addScaled(c, n, r * Math.cos(v), b, r * Math.sin(v));
    return [p[0], p[1] * s, p[2]];
  }
  const c: Vec3 = [1.5 * Math.cos(u), .32 * Math.sin(3 * u), 1.5 * Math.sin(u)];
  const t = unit3([-1.5 * Math.sin(u), .96 * Math.cos(3 * u), 1.5 * Math.cos(u)]), n: Vec3 = [Math.cos(u), 0, Math.sin(u)], b = unit3(cross3(t, n));
  const x = .42 * f * Math.cos(v), y = .22 * f * Math.sin(v), twist = 2 * u + ripple * Math.sin(3 * u);
  const p = addScaled(c, n, x * Math.cos(twist) - y * Math.sin(twist), b, x * Math.sin(twist) + y * Math.cos(twist));
  return [p[0], p[1] * s, p[2]];
}
function spherePoint(recipe: FormRecipe, u: number, theta: number): Vec3 {
  const f = recipe.fullness / 100, s = recipe.stretch / 100, ripple = recipe.ripple / 100, st = Math.sin(theta);
  if (recipe.form === 1) {
    const power = (x: number) => Math.sign(x) * Math.abs(x) ** f;
    const r = 1.25 * (1 + ripple * Math.sin(5 * u) * st * st);
    return [r * power(st * Math.cos(u)), 1.25 * s * power(Math.cos(theta)), r * power(st * Math.sin(u))];
  }
  const m = recipe.form === 2 ? 1 + .12 * Math.cos(6 * u) * st * st + ripple * Math.cos(4 * theta) * st : 1 + ripple * Math.cos(8 * theta) * st * st + .1 * Math.sin(3 * u) * st * st;
  return [1.2 * f * st * Math.cos(u) * m, (recipe.form === 2 ? 1.6 : 1.25) * s * Math.cos(theta), 1.2 * f * st * Math.sin(u) * m];
}
export function makeFormMesh(recipe: FormRecipe): FormMesh {
  const level = formLevels[recipe.detail], nu = level * 2, nv = level / 2;
  const vertices: Vec3[] = [], faces: [number, number, number][] = [];
  if (foundryForms[recipe.form].genus === 1) {
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) vertices.push(tubePoint(recipe, tau * i / nu, tau * j / nv));
    const index = (i: number, j: number) => (j % nv) * nu + i % nu;
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = index(i, j), b = index(i + 1, j), c = index(i + 1, j + 1), d = index(i, j + 1); faces.push([a, b, c], [a, c, d]); }
  } else {
    vertices.push(spherePoint(recipe, 0, 0));
    for (let j = 1; j < nv; j++) for (let i = 0; i < nu; i++) vertices.push(spherePoint(recipe, tau * i / nu, Math.PI * j / nv));
    vertices.push(spherePoint(recipe, 0, Math.PI));
    const ring = (i: number, j: number) => 1 + (j - 1) * nu + i % nu;
    for (let i = 0; i < nu; i++) faces.push([0, ring(i + 1, 1), ring(i, 1)]);
    for (let j = 1; j < nv - 1; j++) for (let i = 0; i < nu; i++) { const a = ring(i, j), b = ring(i + 1, j), c = ring(i + 1, j + 1), d = ring(i, j + 1); faces.push([a, b, c], [a, c, d]); }
    const south = vertices.length - 1;
    for (let i = 0; i < nu; i++) faces.push([ring(i, nv - 1), ring(i + 1, nv - 1), south]);
  }
  let signedVolume = faces.reduce((sum, [a, b, c]) => sum + dot3(vertices[a], cross3(vertices[b], vertices[c])) / 6, 0);
  if (signedVolume < 0) { faces.forEach(face => { [face[1], face[2]] = [face[2], face[1]]; }); signedVolume = -signedVolume; }
  const normals: Vec3[] = vertices.map(() => [0, 0, 0]), edgeMap = new Map<string, { edge: [number, number]; count: number; direction: number }>();
  let area = 0;
  for (const [a, b, c] of faces) {
    const normal = cross3(sub3(vertices[b], vertices[a]), sub3(vertices[c], vertices[a])); area += Math.hypot(...normal) / 2;
    for (const index of [a, b, c]) for (let k = 0; k < 3; k++) normals[index][k] += normal[k];
    for (const [start, end] of [[a, b], [b, c], [c, a]]) {
      const key = Math.min(start, end) + ":" + Math.max(start, end), previous = edgeMap.get(key), direction = start < end ? 1 : -1;
      if (previous) { previous.count++; previous.direction += direction; } else edgeMap.set(key, { edge: [start, end], count: 1, direction });
    }
  }
  const min: Vec3 = [Infinity, Infinity, Infinity], max: Vec3 = [-Infinity, -Infinity, -Infinity];
  for (const p of vertices) for (let k = 0; k < 3; k++) { min[k] = Math.min(min[k], p[k]); max[k] = Math.max(max[k], p[k]); }
  const size = sub3(max, min), center = min.map((value, k) => (value + max[k]) / 2) as Vec3, radius = Math.max(...vertices.map(p => Math.hypot(...sub3(p, center))));
  const edges = [...edgeMap.values()].map(value => value.edge), closed = [...edgeMap.values()].every(value => value.count === 2 && value.direction === 0);
  return { vertices, faces, normals: normals.map(unit3), edges, bounds: { min, max, size, center, radius }, area, volume: signedVolume, closed, euler: vertices.length - edges.length + faces.length };
}
export function rotateForm(p: Vec3, view: FoundryView): Vec3 {
  const yaw = view.yaw * Math.PI / 180, pitch = view.pitch * Math.PI / 180;
  const x = Math.cos(yaw) * p[0] + Math.sin(yaw) * p[2], z = -Math.sin(yaw) * p[0] + Math.cos(yaw) * p[2];
  return [x, Math.cos(pitch) * p[1] - Math.sin(pitch) * z, Math.sin(pitch) * p[1] + Math.cos(pitch) * z];
}
export function projectForm(mesh: FormMesh, view: FoundryView, width = 640, height = 480, fitRadius = mesh.bounds.radius) {
  return mesh.vertices.map(vertex => {
    const p = rotateForm(sub3(vertex, mesh.bounds.center).map(value => value / fitRadius) as Vec3, view);
    const scale = view.zoom / 100 * (view.ortho ? .82 : 2.7 / (4.2 - p[2]));
    return [width / 2 + p[0] * scale * height / 2, height / 2 - p[1] * scale * height / 2] as [number, number];
  });
}
const recipeValues = (r: FormRecipe) => [r.form, r.fullness, r.stretch, r.ripple, r.detail];
function readRecipe(values: number[]): FormRecipe | null {
  if (values.length !== 5 || values.some(n => !Number.isInteger(n))) return null;
  const [form, fullness, stretch, ripple, detail] = values;
  return form >= 0 && form < 6 && fullness >= 60 && fullness <= 150 && fullness % 5 === 0 && stretch >= 60 && stretch <= 180 && stretch % 5 === 0 && ripple >= 0 && ripple <= 24 && ripple % 2 === 0 && detail >= 0 && detail <= 2 ? { form, fullness, stretch, ripple, detail } : null;
}
export function encodeFoundry(scene: FoundryScene): string {
  const v = scene.view;
  return ["1", recipeValues(scene.recipe).join(","), [v.yaw, v.pitch, v.zoom, v.palette, v.light, +v.wire, +v.ortho, +v.slice, v.cut].join(","), scene.pinned ? recipeValues(scene.pinned).join(",") : "x"].join(".");
}
export function decodeFoundry(value: string | null): FoundryScene | null {
  if (!value || value.length > 180) return null;
  const parts = value.split("."); if (parts.length !== 4 || parts[0] !== "1") return null;
  const nums = (s: string) => /^-?\d+(?:,-?\d+)*$/.test(s) ? s.split(",").map(Number) : [];
  const recipe = readRecipe(nums(parts[1])), pinned = parts[3] === "x" ? null : readRecipe(nums(parts[3])), v = nums(parts[2]);
  if (!recipe || (parts[3] !== "x" && !pinned) || v.length !== 9 || v.some(n => !Number.isInteger(n))) return null;
  const [yaw, pitch, zoom, palette, light, wire, ortho, slice, cut] = v;
  if (yaw < 0 || yaw > 359 || pitch < -75 || pitch > 75 || zoom < 60 || zoom > 180 || zoom % 5 || palette < 0 || palette > 3 || light < 0 || light > 345 || light % 15 || [wire, ortho, slice].some(n => n !== 0 && n !== 1) || cut < -100 || cut > 100 || cut % 5) return null;
  return { recipe, pinned, view: { yaw, pitch, zoom, palette, light, wire: !!wire, ortho: !!ortho, slice: !!slice, cut } };
}
const numberText = (n: number) => Math.abs(n) < .0000005 ? "0" : n.toFixed(6).replace(/\.?0+$/, "");
export function formOBJ(mesh: FormMesh) {
  return ["# Form Foundry / LJL / model units", "o Form_Foundry", ...mesh.vertices.map(p => "v " + p.map(numberText).join(" ")), ...mesh.normals.map(p => "vn " + p.map(numberText).join(" ")), ...mesh.faces.map(face => "f " + face.map(i => `${i + 1}//${i + 1}`).join(" "))].join("\n") + "\n";
}
export function formSTL(mesh: FormMesh): ArrayBuffer {
  const buffer = new ArrayBuffer(84 + mesh.faces.length * 50), view = new DataView(buffer);
  new Uint8Array(buffer, 0, 80).set(new TextEncoder().encode("Form Foundry / LJL / model units"));
  view.setUint32(80, mesh.faces.length, true);
  mesh.faces.forEach(([a, b, c], i) => {
    const normal = unit3(cross3(sub3(mesh.vertices[b], mesh.vertices[a]), sub3(mesh.vertices[c], mesh.vertices[a]))), data = [...normal, ...mesh.vertices[a], ...mesh.vertices[b], ...mesh.vertices[c]], offset = 84 + i * 50;
    data.forEach((n, j) => view.setFloat32(offset + j * 4, n, true)); view.setUint16(offset + 48, 0, true);
  });
  return buffer;
}
export function formWireSVG(mesh: FormMesh, view: FoundryView, width = 800, height = 600, fitRadius = mesh.bounds.radius) {
  const points = projectForm(mesh, view, width, height, fitRadius);
  const path = mesh.edges.map(([a, b]) => `M${points[a].map(numberText).join(",")}L${points[b].map(numberText).join(",")}`).join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="Form Foundry wireframe"><rect width="100%" height="100%" fill="#10232c"/><path d="${path}" fill="none" stroke="${foundryPalettes[view.palette].hex}" stroke-width=".65" opacity=".68"/><text x="24" y="${height - 24}" font-family="system-ui,sans-serif" font-size="16" fill="#dfede8">LJL / FORM FOUNDRY / ${mesh.vertices.length} V / ${mesh.faces.length} F</text></svg>`;
}
