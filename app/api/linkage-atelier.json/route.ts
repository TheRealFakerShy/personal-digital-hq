import { linkageDomain, linkagePreset, linkageStudies, solveLinkage } from "@/lib/linkage-atelier";
export const dynamic = "force-static";
export function GET() { return Response.json({ version: 1, units: "unitless drawing geometry", probeDegrees: 15, studies: linkageStudies.map((p, i) => { const scene = linkagePreset(i); return { id: p.id, title: p.title, scene, domain: linkageDomain(scene), probes: Array.from({ length: 24 }, (_, j) => ({ angle: j * 15, pose: solveLinkage(scene, j * 15) })) }; }) }); }
