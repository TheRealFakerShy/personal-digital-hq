export const signalSize = 4, signalMask = 65535;
export function signalMove(board: number, cell: number): number {
 if (!Number.isInteger(board) || board < 0 || board > signalMask || !Number.isInteger(cell) || cell < 0 || cell >= 16) throw Error("Invalid signal board or cell");
 const row = Math.floor(cell / 4), col = cell % 4;
 for (const [r, c] of [[row, col], [row - 1, col], [row + 1, col], [row, col - 1], [row, col + 1]]) if (r >= 0 && r < 4 && c >= 0 && c < 4) board ^= 1 << (r * 4 + c);
 return board;
}
export function signalDaily(date: string): number {
 const parsed = new Date(date + "T00:00:00.000Z");
 if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !Number.isFinite(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== date) throw Error("Invalid puzzle date");
 let seed = 2166136261; for (const char of date) seed = Math.imul(seed ^ char.charCodeAt(0), 16777619);
 let board = 0; for (let cell = 0; cell < 16; cell++) if ((seed >>> cell) & 1) board = signalMove(board, cell);
 return board || signalMove(0, 5);
}
// Enumerate combinations of the four-by-four linear toggle system. 65,536 candidates maximum.
// This finds a shortest completion, including when the board has multiple solutions.
export function signalSolution(board: number): number[] | null {
 if (!Number.isInteger(board) || board < 0 || board > signalMask) return null;
 const masks = Array.from({ length: 16 }, (_, i) => signalMove(0, i)), effects = new Uint16Array(65536), counts = new Uint8Array(65536);
 let best = -1;
 for (let subset = 0; subset < 65536; subset++) {
  if (subset) { const low = subset & -subset, bit = 31 - Math.clz32(low), rest = subset ^ low; effects[subset] = effects[rest] ^ masks[bit]; counts[subset] = counts[rest] + 1; }
  if (effects[subset] === board && (best < 0 || counts[subset] < counts[best])) best = subset;
 }
 return best < 0 ? null : masks.flatMap((_, i) => best & (1 << i) ? [i] : []);
}
