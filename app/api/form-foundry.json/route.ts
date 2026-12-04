import { formPreset, foundryForms, makeFormMesh } from "@/lib/form-foundry";
export const dynamic = "force-static";
export function GET() {
  return Response.json({ version: 1, units: "model coordinates", forms: foundryForms.map((form, index) => {
    const recipe = formPreset(index), mesh = makeFormMesh(recipe);
    return { ...form, recipe, statistics: { vertices: mesh.vertices.length, triangles: mesh.faces.length, edges: mesh.edges.length, closed: mesh.closed, eulerCharacteristic: mesh.euler, area: mesh.area, volume: mesh.volume, bounds: mesh.bounds } };
  }) });
}
