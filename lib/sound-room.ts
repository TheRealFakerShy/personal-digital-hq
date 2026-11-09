export type SoundState = { key: number; mode: "major" | "minor"; bpm: number; inversion: number; wave: "sine" | "triangle"; style: "together" | "arpeggio"; volume: number; degrees: [number, number, number, number] };
export type SoundEvent = { midi: number; start: number; duration: number; step: number; voice: number };
export const pitchNames = ["C", "C♯/D♭", "D", "D♯/E♭", "E", "F", "F♯/G♭", "G", "G♯/A♭", "A", "A♯/B♭", "B"] as const;
export const soundScales = { major: [0, 2, 4, 5, 7, 9, 11], minor: [0, 2, 3, 5, 7, 8, 10] } as const;
export const degreeNames = { major: ["I", "ii", "iii", "IV", "V", "vi", "vii°"], minor: ["i", "ii°", "III", "iv", "v", "VI", "VII"] } as const;
export const defaultSound: SoundState = { key: 0, mode: "major", bpm: 96, inversion: 0, wave: "triangle", style: "together", volume: 12, degrees: [0, 5, 3, 4] };
export const soundPresets: SoundState[] = [defaultSound, { ...defaultSound, key: 9, mode: "minor", bpm: 80, wave: "sine", degrees: [0, 5, 2, 6] }, { ...defaultSound, key: 2, bpm: 112, style: "arpeggio", inversion: 1, degrees: [0, 3, 1, 4] }, { ...defaultSound, key: 5, bpm: 72, inversion: 2, degrees: [0, 3, 0, 4] }];
export function cloneSound(s: SoundState): SoundState { return { ...s, degrees: [...s.degrees] }; }
export function validSound(value: unknown): value is SoundState {
  if (!value || typeof value !== "object") return false;
  const s = value as SoundState;
  return Number.isInteger(s.key) && s.key >= 0 && s.key <= 11 && ["major", "minor"].includes(s.mode) && Number.isInteger(s.bpm) && s.bpm >= 60 && s.bpm <= 140 && [0, 1, 2].includes(s.inversion) && ["sine", "triangle"].includes(s.wave) && ["together", "arpeggio"].includes(s.style) && Number.isInteger(s.volume) && s.volume >= 0 && s.volume <= 25 && Array.isArray(s.degrees) && s.degrees.length === 4 && s.degrees.every(d => Number.isInteger(d) && d >= 0 && d < 7);
}
export const noteFrequency = (midi: number) => 440 * 2 ** ((midi - 69) / 12);
export function noteName(midi: number) { return `${pitchNames[((midi % 12) + 12) % 12]}${Math.floor(midi / 12) - 1}`; }
export function soundChord(state: SoundState, degree: number) {
  const scale = soundScales[state.mode], base = 48 + state.key;
  const raw = [0, 2, 4].map(interval => base + scale[(degree + interval) % 7] + Math.floor((degree + interval) / 7) * 12);
  const third = raw[1] - raw[0], fifth = raw[2] - raw[0], quality = fifth === 6 ? "diminished" : third === 3 ? "minor" : "major";
  const notes = [...raw]; for (let i = 0; i < state.inversion; i++) notes.push(notes.shift()! + 12);
  return { notes, quality, root: raw[0], roman: degreeNames[state.mode][degree] };
}
export function soundPlan(state: SoundState) {
  const slot = 120 / state.bpm;
  const chords = state.degrees.map(d => soundChord(state, d));
  const events: SoundEvent[] = chords.flatMap((chord, step) => chord.notes.map((midi, voice) => {
    const offset = state.style === "arpeggio" ? voice * slot / 3 : 0;
    return { midi, start: step * slot + offset, duration: slot - offset - .035, step, voice };
  }));
  return { slot, duration: slot * 4 + .15, chords, events };
}
export function soundHash(s: SoundState) { const { key, mode, bpm, inversion, wave, style, volume, degrees } = s; return "#sound=" + encodeURIComponent(JSON.stringify({ v: 1, key, mode, bpm, inversion, wave, style, volume, degrees })); }
export function readSoundHash(hash: string): SoundState | null {
  if (!hash.startsWith("#sound=") || hash.length > 1500) return null;
  try { const raw = JSON.parse(decodeURIComponent(hash.slice(7))); if (raw.v !== 1) return null; const { key, mode, bpm, inversion, wave, style, volume, degrees } = raw; const state = { key, mode, bpm, inversion, wave, style, volume, degrees }; return validSound(state) ? cloneSound(state) : null; } catch { return null; }
}
export function soundRecipe(s: SoundState) { return JSON.stringify({ v: 1, settings: s }, null, 2); }
export function readSoundRecipe(raw: string): SoundState | null { if (raw.length > 6000) return null; try { const value = JSON.parse(raw); return value.v === 1 && validSound(value.settings) ? readSoundHash(soundHash(value.settings)) : null; } catch { return null; } }
export function soundNotes(s: SoundState, zh: boolean) {
  const plan = soundPlan(s);
  return `# ${zh ? "声音实验室" : "Sound Room"}\n\n${zh ? "调性" : "Key"}: ${pitchNames[s.key]} / ${s.mode}\nBPM: ${s.bpm}\n${zh ? "转位" : "Inversion"}: ${s.inversion}\n${zh ? "音色" : "Wave"}: ${s.wave}\n${zh ? "演奏" : "Style"}: ${s.style}\n${zh ? "音量" : "Level"}: ${s.volume}%\n${zh ? "总时长（含尾部留白）" : "Duration, including trailing silence"}: ${plan.duration.toFixed(3)} s\n\n` + plan.chords.map((c, i) => `${i + 1}. ${c.roman} / ${c.quality}: ${c.notes.map(m => `${noteName(m)} (${noteFrequency(m).toFixed(2)} Hz)`).join(", ")}`).join("\n") + `\n\n${zh ? "每段两拍；四段自然大调或自然小调三和弦。A4=440 Hz，十二平均律。音符名使用固定的升降号对照，并非完整的调内拼写。声音由浏览器合成。" : "Two beats per step; four diatonic triads in major or natural minor. A4=440 Hz, twelve-tone equal temperament. Fixed enharmonic pitch labels do not express full key-specific spelling. Audio is synthesised in the browser."}\n`;
}
export function pcmWav(samples: Float32Array, sampleRate: number) {
  const bytes = new Uint8Array(44 + samples.length * 2), view = new DataView(bytes.buffer);
  const ascii = (at: number, text: string) => { for (let i = 0; i < text.length; i++) view.setUint8(at + i, text.charCodeAt(i)); };
  ascii(0, "RIFF"); view.setUint32(4, bytes.length - 8, true); ascii(8, "WAVE"); ascii(12, "fmt "); view.setUint32(16, 16, true); view.setUint16(20, 1, true); view.setUint16(22, 1, true); view.setUint32(24, sampleRate, true); view.setUint32(28, sampleRate * 2, true); view.setUint16(32, 2, true); view.setUint16(34, 16, true); ascii(36, "data"); view.setUint32(40, samples.length * 2, true);
  samples.forEach((sample, i) => { const v = Number.isFinite(sample) ? Math.max(-1, Math.min(1, sample)) : 0; view.setInt16(44 + i * 2, Math.round(v * (v < 0 ? 32768 : 32767)), true); });
  return bytes;
}
