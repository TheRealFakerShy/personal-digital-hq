import { fractalRows, validFractalSpec, type FractalSpec } from "./fractal-voyage";

type Request = { id: number; spec: FractalSpec } | { cancel: true };
const scope = globalThis as unknown as { onmessage: ((event: MessageEvent<Request>) => void) | null; postMessage: (message: unknown, transfer?: ArrayBuffer[]) => void };
let version = 0;
scope.onmessage = event => {
  const token = ++version, request = event.data;
  if (!request || typeof request !== "object") return;
  if ("cancel" in request || !validFractalSpec(request.spec) || !Number.isInteger(request.id)) return;
  void draw(request.id, request.spec, token);
};
async function draw(id: number, spec: FractalSpec, token: number) {
  try {
    const pixels = new Uint8ClampedArray(spec.width * spec.height * 4); let unescaped = 0, previousProgress = -1;
    for (let row = 0; row < spec.height; row += 4) {
      if (token !== version) return;
      unescaped += fractalRows(spec, pixels, row, 4);
      const progress = Math.min(100, Math.floor((row + 4) / spec.height * 10) * 10);
      if (progress !== previousProgress) { scope.postMessage({ kind: "progress", id, progress }); previousProgress = progress; }
      await new Promise<void>(resolve => setTimeout(resolve, 0));
    }
    if (token === version) scope.postMessage({ kind: "done", id, buffer: pixels.buffer, unescaped }, [pixels.buffer]);
  } catch { if (token === version) scope.postMessage({ kind: "error", id }); }
}
