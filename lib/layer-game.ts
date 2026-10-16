export const layerGoal = 8;
export type Layer = { x: number; width: number; precision: number };
export type LayerGame = { layers: Layer[]; state: "ready" | "playing" | "won" | "lost"; last: "none" | "perfect" | "trimmed" | "missed" };
export const newLayerGame = (): LayerGame => ({layers:[{x:30,width:40,precision:1}],state:"ready",last:"none"});
export const gameScore = (game: LayerGame) => (game.layers.length - 1) * 100 + Math.round(game.layers.slice(1).reduce((sum,layer)=>sum+layer.precision*25,0));
export function placeLayer(game: LayerGame, x: number): LayerGame {
  if(game.state !== "playing" || !Number.isFinite(x)) return game;
  const base=game.layers.at(-1)!;
  x=Math.max(0,Math.min(100-base.width,x));
  const left=Math.max(base.x,x),right=Math.min(base.x+base.width,x+base.width),overlap=right-left;
  if(overlap < 1) return {...game,state:"lost",last:"missed"};
  const perfect=Math.abs(x-base.x)<=.6;
  const layer=perfect?{...base,precision:1}:{x:left,width:overlap,precision:overlap/base.width};
  const layers=[...game.layers,layer];
  return {layers,state:layers.length-1>=layerGoal?"won":"playing",last:perfect?"perfect":"trimmed"};
}
