import { fractalRows, validFractalSpec, type FractalSpec } from "./fractal-voyage";

export type FractalFrame = { spec: FractalSpec; pixels: Uint8ClampedArray<ArrayBuffer>; unescaped: number; backend: "worker" | "cooperative" };
export function createFractalRenderer(onProgress: (progress: number) => void, onFrame: (frame: FractalFrame) => void) {
  let worker: Worker | null = null, serial = 0, disposed = false, latest: { id: number; spec: FractalSpec } | null = null;
  async function cooperate(id: number, spec: FractalSpec) {
    const pixels = new Uint8ClampedArray(spec.width * spec.height * 4), rows = Math.max(1, Math.min(4, Math.floor(250000 / (spec.width * spec.iterations)))); let unescaped = 0, previousProgress = -1;
    for (let row = 0; row < spec.height; row += rows) {
      if (disposed || serial !== id) return;
      unescaped += fractalRows(spec, pixels, row, rows);
      const progress = Math.min(100, Math.floor((row + rows) / spec.height * 10) * 10);
      if (progress !== previousProgress) { onProgress(progress); previousProgress = progress; }
      await new Promise<void>(resolve => setTimeout(resolve, 0));
    }
    if (!disposed && serial === id) onFrame({ spec, pixels, unescaped, backend: "cooperative" });
  }
  const fallback = () => { worker?.terminate(); worker = null; if (latest && !disposed) void cooperate(latest.id, latest.spec); };
  try {
    worker = new Worker(new URL("./fractal-worker.ts", import.meta.url), { type: "module", name: "fractal-voyage" });
    worker.onmessage = event => {
      const value = event.data; if (disposed || !latest || value.id !== serial) return;
      if (value.kind === "progress") onProgress(value.progress);
      else if (value.kind === "done" && value.buffer instanceof ArrayBuffer) onFrame({ spec: latest.spec, pixels: new Uint8ClampedArray(value.buffer), unescaped: value.unescaped, backend: "worker" });
      else if (value.kind === "error") fallback();
    };
    worker.onerror = event => { event.preventDefault(); fallback(); };
  } catch { worker = null; }
  return {
    render(spec: FractalSpec) {
      if (disposed || !validFractalSpec(spec)) return;
      latest = { id: ++serial, spec }; onProgress(0);
      if (worker) { try { worker.postMessage(latest); } catch { fallback(); } }
      else void cooperate(latest.id, spec);
    },
    cancel() { serial++; latest = null; worker?.postMessage({ cancel: true }); },
    dispose() { disposed = true; serial++; latest = null; worker?.terminate(); worker = null; },
  };
}
