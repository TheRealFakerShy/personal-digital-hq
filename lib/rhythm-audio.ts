import { rhythmEvents, rhythmTime, type RhythmScene } from "./rhythm-loom";

export const rhythmSampleRate = 22050;
export const rhythmTail = .32;
export function rhythmVoice(voice: number, rate = rhythmSampleRate): Float32Array<ArrayBuffer> {
  const duration = [.25, .16, .30][voice], output = new Float32Array(Math.ceil(duration * rate)); let seed = 0x6d2b79f5;
  for (let i = 0; i < output.length; i++) { const t = i / rate, attack = Math.min(1, t / .003); let value = 0;
    if (voice === 0) { const phase = 2 * Math.PI * (47 * t + 100 * .025 * (1 - Math.exp(-t / .025))); value = .65 * Math.sin(phase) * Math.exp(-t * 22); }
    else if (voice === 1) { seed ^= seed << 13; seed ^= seed >>> 17; seed ^= seed << 5; const noise = (seed >>> 0) / 0xffffffff * 2 - 1; value = .4 * noise * Math.exp(-t * 38) + .12 * Math.sin(2 * Math.PI * 185 * t) * Math.exp(-t * 35); }
    else { value = .32 * (Math.sin(2 * Math.PI * 880 * t) + .4 * Math.sin(2 * Math.PI * 1320 * t) + .2 * Math.sin(2 * Math.PI * 2112 * t)) * Math.exp(-t * 17); }
    output[i] = value * attack;
  } return output;
}
export function renderRhythmAudio(scene: RhythmScene) {
  const rate = rhythmSampleRate, output = new Float32Array(Math.ceil((rhythmTime(scene, scene.window) + rhythmTail) * rate)), voices = [0, 1, 2].map(v => rhythmVoice(v, rate));
  for (const event of rhythmEvents(scene)) if (event.audible) { const start = Math.round(event.time * rate), voice = voices[event.track]; for (let i = 0; i < voice.length && start + i < output.length; i++) output[start + i] += voice[i] * event.gain; }
  return output;
}
export function rhythmWAV(scene: RhythmScene): ArrayBuffer {
  const samples = renderRhythmAudio(scene), data = new ArrayBuffer(44 + samples.length * 2), view = new DataView(data), ascii = (offset: number, value: string) => { [...value].forEach((c, i) => view.setUint8(offset + i, c.charCodeAt(0))); };
  ascii(0, "RIFF"); view.setUint32(4, data.byteLength - 8, true); ascii(8, "WAVE"); ascii(12, "fmt "); view.setUint32(16, 16, true); view.setUint16(20, 1, true); view.setUint16(22, 1, true); view.setUint32(24, rhythmSampleRate, true); view.setUint32(28, rhythmSampleRate * 2, true); view.setUint16(32, 2, true); view.setUint16(34, 16, true); ascii(36, "data"); view.setUint32(40, samples.length * 2, true);
  samples.forEach((sample, i) => view.setInt16(44 + i * 2, Math.round(Math.max(-1, Math.min(1, sample)) * 32767), true)); return data;
}
export function createRhythmPlayer(onTick: (tick: number) => void, onEnd: () => void) {
  let context: AudioContext | null = null, source: AudioBufferSourceNode | null = null, timer: ReturnType<typeof setInterval> | null = null, serial = 0, disposed = false;
  function stop() { serial++; if (timer) clearInterval(timer); timer = null; if (source) { source.onended = null; try { source.stop(); } catch { } source.disconnect(); } source = null; }
  return {
    async play(scene: RhythmScene, frame: number) {
      stop(); const id = serial; if (disposed) return;
      context ??= new AudioContext(); await context.resume(); if (disposed || id !== serial) return;
      const start = frame >= scene.window ? 0 : frame, offset = rhythmTime(scene, start), samples = renderRhythmAudio(scene), buffer = context.createBuffer(1, samples.length, rhythmSampleRate); buffer.copyToChannel(samples, 0);
      source = context.createBufferSource(); source.buffer = buffer; source.connect(context.destination); const origin = context.currentTime + .04;
      source.start(origin, offset); onTick(start);
      timer = setInterval(() => { if (!context || id !== serial) return; const elapsed = Math.max(0, context.currentTime - origin + offset); let tick = start; while (tick < scene.window && rhythmTime(scene, tick + 1) <= elapsed) tick++; onTick(tick); }, 24);
      source.onended = () => { if (id !== serial || disposed) return; stop(); onTick(scene.window); onEnd(); };
    },
    stop,
    dispose() { disposed = true; stop(); void context?.close(); context = null; },
  };
}
