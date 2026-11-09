import { noteFrequency, pcmWav, soundPlan, type SoundEvent, type SoundState } from "./sound-room";

export function scheduleSound(context: BaseAudioContext, events: SoundEvent[], wave: SoundState["wave"], volume: number, when: number) {
  const master = context.createGain(); master.gain.value = volume / 300; master.connect(context.destination);
  const oscillators = events.map(event => {
    const oscillator = context.createOscillator(), envelope = context.createGain(), start = when + event.start, end = start + event.duration;
    oscillator.type = wave; oscillator.frequency.value = noteFrequency(event.midi);
    envelope.gain.setValueAtTime(0, start); envelope.gain.linearRampToValueAtTime(1, start + .018); envelope.gain.setValueAtTime(1, Math.max(start + .018, end - .12)); envelope.gain.linearRampToValueAtTime(0, end);
    oscillator.connect(envelope); envelope.connect(master); oscillator.onended = () => { oscillator.disconnect(); envelope.disconnect(); };
    oscillator.start(start); oscillator.stop(end); return oscillator;
  });
  return { master, oscillators };
}

export class SoundPlayer {
  private context: AudioContext | null = null;
  private current: ReturnType<typeof scheduleSound> | null = null;
  private frame = 0;
  private epoch = 0;
  stop() {
    this.epoch++; cancelAnimationFrame(this.frame); this.frame = 0;
    const run = this.current; this.current = null;
    if (!run || !this.context) return;
    const now = this.context.currentTime;
    run.master.gain.cancelScheduledValues(now); run.master.gain.setValueAtTime(run.master.gain.value, now); run.master.gain.linearRampToValueAtTime(0, now + .015);
    for (const node of run.oscillators) { try { node.stop(now + .02); } catch { /* already ended */ } }
    setTimeout(() => run.master.disconnect(), 40);
  }
  async play(events: SoundEvent[], state: SoundState, duration: number, onTime: (seconds: number) => void, onEnd: () => void) {
    this.stop(); const epoch = this.epoch;
    if (!this.context || this.context.state === "closed") this.context = new AudioContext();
    await this.context.resume(); if (epoch !== this.epoch) return false;
    if (this.context.state !== "running") throw Error("audio-suspended");
    const start = this.context.currentTime + .04;
    this.current = scheduleSound(this.context, events, state.wave, state.volume, start);
    const tick = () => { if (epoch !== this.epoch || !this.context) return; const elapsed = Math.max(0, this.context.currentTime - start); onTime(Math.min(duration, elapsed)); if (elapsed >= duration) { this.stop(); onEnd(); } else this.frame = requestAnimationFrame(tick); };
    this.frame = requestAnimationFrame(tick); return true;
  }
  dispose() { this.stop(); if (this.context && this.context.state !== "closed") void this.context.close().catch(() => {}); this.context = null; }
}

export async function renderSoundWav(state: SoundState) {
  const plan = soundPlan(state), rate = 44100;
  const context = new OfflineAudioContext(1, Math.ceil(plan.duration * rate), rate);
  scheduleSound(context, plan.events, state.wave, state.volume, 0);
  const buffer = await context.startRendering(); return pcmWav(buffer.getChannelData(0), rate);
}
