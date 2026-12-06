import { cellAnalysis, cellLetter, cellPalettes, cellPolygonPath, cellProject, reliefPieces, type CellPoint, type CellScene, type CellSession } from "./cell-studio";
type Vertex = [number, number, number];
export type CellTriangle = [Vertex, Vertex, Vertex];
const number = (value: number) => Number(value.toFixed(8)).toString();
export function cellTriangles(scene: CellScene) {
  return cellAnalysis(scene).filter(c => c.tile.length).map(c => {
    const bottom = c.tile.map(([x, y]): Vertex => [x, y, 0]), top = c.tile.map(([x, y]): Vertex => [x, y, scene.depth]), triangles: CellTriangle[] = [];
    for (let i = 1; i < c.tile.length - 1; i++) { triangles.push([top[0], top[i], top[i + 1]], [bottom[0], bottom[i + 1], bottom[i]]); }
    for (let i = 0; i < c.tile.length; i++) { const j = (i + 1) % c.tile.length; triangles.push([bottom[i], bottom[j], top[j]], [bottom[i], top[j], top[i]]); }
    return { id: c.id, triangles };
  });
}
export function cellSTL(scene: CellScene) {
  return cellTriangles(scene).map(cell => {
    const name = "cell_" + cellLetter(cell.id), lines = ["solid " + name];
    for (const [a, b, c] of cell.triangles) { const u = b.map((v, i) => v - a[i]), v = c.map((n, i) => n - a[i]), normal = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], length = Math.hypot(...normal);
      lines.push("  facet normal " + normal.map(n => number(n / length)).join(" "), "    outer loop", ...[a, b, c].map(p => "      vertex " + p.map(number).join(" ")), "    endloop", "  endfacet");
    }
    lines.push("endsolid " + name); return lines.join("\n");
  }).join("\n") + "\n";
}
export function cellCSV(session: CellSession) {
  const rows = ["variant,id,x,y,radius,mode,region_area,region_percent,centroid_x,centroid_y,tile_area,tile_vertices,height,drawing_units"];
  for (const [variant, scene] of [["current", session.scene], ["reference", session.reference]] as const) if (scene) for (const cell of cellAnalysis(scene)) rows.push([variant, cellLetter(cell.id), ...scene.sites[cell.id], scene.mode, cell.area, cell.area / 10000, ...(cell.centroid ?? ["", ""]), cell.tileArea, cell.tile.length, scene.depth, "unitless"].join(","));
  return rows.join("\r\n") + "\r\n";
}
export function cellDXF(session: CellSession) {
  const lines: (string | number)[] = [], put = (...v: (string | number)[]) => lines.push(...v); let handle = 16;
  const id = () => (handle++).toString(16).toUpperCase();
  put(0, "SECTION", 2, "HEADER", 9, "$ACADVER", 1, "AC1015", 9, "$INSUNITS", 70, 0, 0, "ENDSEC", 0, "SECTION", 2, "TABLES");
  put(0, "TABLE", 2, "LTYPE", 5, id(), 100, "AcDbSymbolTable", 70, 1, 0, "LTYPE", 5, id(), 100, "AcDbSymbolTableRecord", 100, "AcDbLinetypeTableRecord", 2, "CONTINUOUS", 70, 0, 3, "Solid line", 72, 65, 73, 0, 40, 0, 0, "ENDTAB");
  put(0, "TABLE", 2, "LAYER", 5, id(), 100, "AcDbSymbolTable", 70, 3);
  for (const [name, color] of [["0", 7], ["CURRENT", 3], ["REFERENCE", 8]]) put(0, "LAYER", 5, id(), 100, "AcDbSymbolTableRecord", 100, "AcDbLayerTableRecord", 2, name, 70, 0, 62, color, 6, "CONTINUOUS");
  put(0, "ENDTAB", 0, "ENDSEC", 0, "SECTION", 2, "ENTITIES");
  for (const [layer, scene] of [["CURRENT", session.scene], ["REFERENCE", session.reference]] as const) if (scene) for (const cell of cellAnalysis(scene)) if (cell.tile.length) {
    put(0, "LWPOLYLINE", 5, id(), 100, "AcDbEntity", 8, layer, 100, "AcDbPolyline", 90, cell.tile.length, 70, 1);
    for (const [x, y] of cell.tile) put(10, number(x), 20, number(y));
  }
  put(0, "ENDSEC", 0, "EOF"); return lines.join("\r\n") + "\r\n";
}
const points = (p: CellPoint[]) => p.map(v => v.map(number).join(",")).join(" ");
export function cellArtwork(scene: CellScene) {
  const palette = cellPalettes[scene.palette], cells = cellAnalysis(scene);
  let art = `<rect width="800" height="800" rx="24" fill="${palette.bg}"/>`;
  if (scene.view === "relief") {
    art += `<ellipse cx="400" cy="555" rx="310" ry="100" fill="#000000" opacity=".15"/>`;
    for (const piece of reliefPieces(scene)) { const color = palette.colors[piece.id % palette.colors.length]; for (const side of piece.sides) art += `<polygon points="${points(side)}" fill="${color}"/><polygon points="${points(side)}" fill="#000000" opacity=".32"/>`; art += `<polygon data-cell="${piece.id}" points="${points(piece.top)}" fill="${color}" stroke="${palette.bg}" stroke-width=".6"/>`; }
  } else {
    art += `<rect x="52" y="52" width="696" height="696" fill="none" stroke="${palette.muted}" stroke-width="1"/>`;
    for (const cell of cells) if (cell.tile.length) art += `<path data-cell="${cell.id}" d="${cellPolygonPath(cell.tile)}" fill="${palette.colors[cell.id % palette.colors.length]}"/>`;
    if (scene.marks) for (const cell of cells) { const [x, y] = cellProject(scene.sites[cell.id]), centre = cell.centroid ? cellProject(cell.centroid) : null;
      if (centre) art += `<path d="M${x},${y}L${centre[0]},${centre[1]} M${centre[0] - 5},${centre[1]}h10 M${centre[0]},${centre[1] - 5}v10" stroke="${palette.ink}" stroke-width="1.5" stroke-dasharray="3 3" fill="none"/>`;
      art += `<circle cx="${x}" cy="${y}" r="5" fill="${palette.bg}" stroke="${palette.ink}" stroke-width="1.5"/><text x="${x + 10}" y="${y - 9}" font-size="17" fill="${palette.ink}" stroke="${palette.bg}" stroke-width="3" paint-order="stroke">${cellLetter(cell.id)}</text>`;
    }
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="800" viewBox="0 0 800 800" font-family="Segoe UI,Microsoft YaHei,sans-serif">${art}</svg>`;
}
export function cellSVG(session: CellSession) {
  const scenes = [session.scene, ...(session.reference ? [session.reference] : [])], palette = cellPalettes[session.scene.palette];
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${scenes.length * 800}" height="900" viewBox="0 0 ${scenes.length * 800} 900" font-family="Segoe UI,Microsoft YaHei,sans-serif"><rect width="100%" height="100%" fill="${palette.bg}"/>${scenes.map((scene, i) => `<g transform="translate(${i * 800} 0)">${cellArtwork(scene)}<g fill="${palette.ink}"><text x="52" y="841" font-size="23">${i ? "Pinned / 固定参照" : "Cell Studio / 分区画室"}</text><text x="52" y="875" font-size="16">${scene.mode} · gap ${scene.gap} · height ${scene.depth} · ${cellAnalysis(scene).filter(c => c.tile.length).length} pieces · unitless</text></g></g>`).join("")}</svg>`;
}
