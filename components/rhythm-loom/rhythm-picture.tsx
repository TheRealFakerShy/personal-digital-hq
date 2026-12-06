import { rhythmHas, rhythmPalettes, rhythmPoint, type RhythmScene } from "@/lib/rhythm-loom";

export function RhythmPicture({ scene, cursor = false }: { scene: RhythmScene; cursor?: boolean }) {
  const p = rhythmPalettes[scene.palette];
  return <svg viewBox="0 0 560 560" aria-hidden="true" data-testid="rhythm-picture"><rect width="560" height="560" rx="28" fill={p.bg}/><circle cx="280" cy="280" r="36" fill="none" stroke={p.line}/>{scene.tracks.map((t, i) => {
    const radius = 93 + i * 67, hand = rhythmPoint(scene.frame % t.steps, t.steps, radius);
    return <g key={i} opacity={t.muted ? .32 : 1}><circle cx="280" cy="280" r={radius} fill="none" stroke={p.line}/>{Array.from({ length: t.steps }, (_, step) => { const [x, y] = rhythmPoint(step, t.steps, radius), on = rhythmHas(t.mask, step), active = cursor && scene.frame < scene.window && step === scene.frame % t.steps; return <g key={step}>{active && <circle cx={x} cy={y} r="20" fill={p.colours[i]} opacity=".2"/>}<circle cx={x} cy={y} r={on ? 11 : 4} fill={on ? p.colours[i] : p.line} stroke={rhythmHas(t.accents, step) ? p.ink : "none"} strokeWidth="3"/></g>; })}{cursor && scene.frame < scene.window && <line x1="280" y1="280" x2={hand[0]} y2={hand[1]} stroke={p.colours[i]} strokeWidth="1.5" opacity=".55"/>}</g>;
  })}<text x="280" y="281" fill={p.ink} fontSize="24" textAnchor="middle" fontFamily="system-ui,sans-serif">{scene.bpm}</text><text x="280" y="303" fill={p.ink} fontSize="10" textAnchor="middle" fontFamily="system-ui,sans-serif">BPM</text></svg>;
}
