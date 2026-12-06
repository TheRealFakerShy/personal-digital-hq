import { rhythmEvents, type RhythmScene } from "./rhythm-loom";

const ascii = (s: string) => [...s].map(c => c.charCodeAt(0));
const big = (value: number, bytes: number) => Array.from({ length: bytes }, (_, i) => value >>> ((bytes - i - 1) * 8) & 255);
function variable(value: number) { const bytes = [value & 127]; while ((value >>>= 7)) bytes.unshift((value & 127) | 128); return bytes; }
export function rhythmMIDI(scene: RhythmScene): Uint8Array<ArrayBuffer> {
  const chunk = (data: number[]) => [...ascii("MTrk"), ...big(data.length, 4), ...data], tempo = Math.round(60000000 / scene.bpm), endTick = scene.window * 240;
  const conductor = chunk([0, 255, 81, 3, ...big(tempo, 3), ...variable(endTick), 255, 47, 0]);
  const tracks = scene.tracks.map((_, track) => {
    const events: { tick: number; bytes: number[]; off: boolean }[] = [];
    for (const e of rhythmEvents(scene)) if (e.track === track && e.audible) { const tick = e.tick * 240 + (e.tick % 2 ? Math.round(scene.swing / 100 * 240) : 0), note = [36, 38, 42][track], velocity = Math.max(1, Math.min(127, Math.round(e.gain * 127))); events.push({ tick, bytes: [0x99, note, velocity], off: false }, { tick: tick + 60, bytes: [0x89, note, 0], off: true }); }
    events.sort((a, b) => a.tick - b.tick || Number(b.off) - Number(a.off)); const data: number[] = []; let previous = 0;
    for (const event of events) { data.push(...variable(event.tick - previous), ...event.bytes); previous = event.tick; }
    data.push(...variable(endTick - previous), 255, 47, 0); return chunk(data);
  });
  return new Uint8Array([...ascii("MThd"), ...big(6, 4), ...big(1, 2), ...big(4, 2), ...big(480, 2), ...conductor, ...tracks.flat()]);
}
