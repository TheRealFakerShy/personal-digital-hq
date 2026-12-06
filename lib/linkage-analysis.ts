import { initialLinkage, linkageView, sampleLinkage, type LinkageScene, type LinkageSample, type LinkageView } from "./linkage-atelier";

type Analysis = { view: LinkageView; samples: LinkageSample[]; referenceSamples: LinkageSample[] };
// Geometry keys deliberately omit the moving input angle. Keep the bounded,
// immutable-by-convention trace data outside the per-frame drawing work.
const cache = new Map<string, Analysis>();
export function analyseLinkageGeometry(code: string): Analysis {
  const previous = cache.get(code); if (previous) return previous;
  const [currentCode, referenceCode] = JSON.parse(code), current = { ...initialLinkage, ...JSON.parse(currentCode) } as LinkageScene, reference = referenceCode ? { ...initialLinkage, ...JSON.parse(referenceCode) } as LinkageScene : null;
  const result = { view: linkageView([current, ...(reference ? [reference] : [])]), samples: sampleLinkage(current), referenceSamples: reference ? sampleLinkage(reference) : [] };
  if (cache.size >= 8) cache.delete(cache.keys().next().value!); cache.set(code, result); return result;
}
