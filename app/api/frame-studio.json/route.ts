import { defaultRecipe, encodeFrameRecipe, frameRatios, frameSceneIds, frameScenes, frameTones } from "@/lib/frame-studio";

export const dynamic = "force-static";

export function GET() {
  return Response.json({
    version: 1,
    illustrative: true,
    defaultRecipe: encodeFrameRecipe(defaultRecipe),
    ratios: frameRatios,
    tones: frameTones,
    scenes: Object.fromEntries(frameSceneIds.map(id => {
      const scene = frameScenes[id];
      return [id, { ...scene, studies: scene.studies.map(study => ({
        ...study, recipe: encodeFrameRecipe({ scene: id, ...study.settings }),
      })) }];
    })),
  });
}
