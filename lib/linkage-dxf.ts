import { linkageSegments, sampleLinkage, solveLinkage, type LinkagePoint, type LinkageSession } from "./linkage-atelier";

export function linkageDXF(session: LinkageSession) {
  const pairs: (string | number)[] = [], add = (...values: (string | number)[]) => pairs.push(...values), layers = ["CURRENT", "TRACE", "REFERENCE", "REFERENCE_TRACE", "JOINTS"];
  add(0, "SECTION", 2, "HEADER", 9, "$ACADVER", 1, "AC1015", 9, "$INSUNITS", 70, 0, 0, "ENDSEC");
  add(0, "SECTION", 2, "TABLES", 0, "TABLE", 2, "LTYPE", 5, "10", 100, "AcDbSymbolTable", 70, 1, 0, "LTYPE", 100, "AcDbSymbolTableRecord", 100, "AcDbLinetypeTableRecord", 2, "CONTINUOUS", 70, 0, 3, "Solid line", 72, 65, 73, 0, 40, 0, 0, "ENDTAB", 0, "TABLE", 2, "LAYER", 5, "20", 100, "AcDbSymbolTable", 70, layers.length);
  layers.forEach((name, i) => add(0, "LAYER", 100, "AcDbSymbolTableRecord", 100, "AcDbLayerTableRecord", 2, name, 70, 0, 62, [7, 2, 4, 6, 7][i], 6, "CONTINUOUS")); add(0, "ENDTAB", 0, "ENDSEC", 0, "SECTION", 2, "BLOCKS", 0, "ENDSEC", 0, "SECTION", 2, "ENTITIES");
  const line = (a: LinkagePoint, b: LinkagePoint, layer: string) => add(0, "LINE", 100, "AcDbEntity", 8, layer, 100, "AcDbLine", 10, a[0], 20, a[1], 30, 0, 11, b[0], 21, b[1], 31, 0);
  for (const [scene, layer, pathLayer] of [[session.scene, "CURRENT", "TRACE"], [session.reference, "REFERENCE", "REFERENCE_TRACE"]] as const) if (scene) {
    const p = solveLinkage(scene); line([0, 0], p.D, layer); line([0, 0], p.A, layer);
    if (p.B && p.P) { line(p.A, p.B, layer); line(p.D, p.B, layer); line(p.A, p.P, layer); line(p.B, p.P, layer); }
    for (const point of [[0, 0], p.D, p.A, ...(p.B && p.P ? [p.B, p.P] : [])] as LinkagePoint[]) add(0, "CIRCLE", 100, "AcDbEntity", 8, "JOINTS", 100, "AcDbCircle", 10, point[0], 20, point[1], 30, 0, 40, 1.5);
    if (scene.trace || layer === "REFERENCE") for (const segment of linkageSegments(sampleLinkage(scene))) {
      if (segment.length < 2) { const [point] = segment; if (point) add(0, "POINT", 100, "AcDbEntity", 8, pathLayer, 100, "AcDbPoint", 10, point[0], 20, point[1], 30, 0); continue; }
      add(0, "LWPOLYLINE", 100, "AcDbEntity", 8, pathLayer, 100, "AcDbPolyline", 90, segment.length, 70, 0); segment.forEach(point => add(10, point[0], 20, point[1]));
    }
  }
  add(0, "ENDSEC", 0, "EOF"); const handled: (string | number)[] = []; let handle = 256; for (let i = 0; i < pairs.length; i += 2) { const code = pairs[i], value = pairs[i + 1]; handled.push(code, value); if (code === 0 && ["LTYPE", "LAYER", "LINE", "CIRCLE", "LWPOLYLINE", "POINT"].includes(String(value))) { handled.push(5, (handle++).toString(16).toUpperCase()); if (value === "LTYPE" || value === "LAYER") handled.push(330, value === "LTYPE" ? "10" : "20"); } } return handled.map(value => typeof value === "number" ? Number(value.toFixed(10)).toString() : value).join("\n") + "\n";
}
