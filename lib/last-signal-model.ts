import { departureMinute, signalLength, signalVersion } from "./last-signal";
import { signalEndings, signalScenes, type SignalChoice, type SignalEnding, type SignalFlag, type SignalSceneKey } from "./last-signal-story";

export type SignalState = { minutes: number; radio: number; trust: number; flags: SignalFlag[] };
type SignalStep = { scene: SignalSceneKey; option: number; choice: SignalChoice; state: SignalState };
export type SignalRun = { steps: SignalStep[]; state: SignalState; scene: SignalSceneKey | null; ending: SignalEnding | null };
export type SignalSave = { route: number[]; endings: Partial<Record<SignalEnding, number[]>> };

export const emptySignalSave: SignalSave = { route: [], endings: {} };
export const crossingRules = { radio: 3, trust: 4, crewRadio: 2, shelterTrust: 2 } as const;
export const signalLimit = { radio: 4, trust: 6 } as const;
const start: SignalState = { minutes: 0, radio: 1, trust: 1, flags: [] };

type SignalStage = SignalSceneKey | {
  when: { flag: SignalFlag } | { minRadio: number };
  yes: SignalSceneKey;
  no: SignalSceneKey;
};

export const signalStages: readonly SignalStage[] = [
  "window", "static", { when: { flag: "jetty" }, yes: "deckhand", no: "hall" },
  "caller", "names", { when: { flag: "caller" }, yes: "lamp", no: "chart" },
  "gate", { when: { minRadio: crossingRules.radio }, yes: "carrier", no: "cable" }, "board",
  "clock", "handoff", "bell",
];

export const signalSampleRoute = [1, 1, 0, 2, 0, 1, 2, 1, 1, 1, 1, 2] as const;

function sceneAt(step: number, state: SignalState): SignalSceneKey | null {
  const stage = signalStages[step];
  if (!stage || typeof stage === "string") return stage ?? null;
  const { when } = stage;
  const matched = "flag" in when ? state.flags.includes(when.flag) : state.radio >= when.minRadio;
  return matched ? stage.yes : stage.no;
}

export function crossingStatus(state: SignalState) {
  const { flags, minutes, radio, trust } = state;
  return {
    window: minutes <= departureMinute,
    radio: radio >= crossingRules.radio,
    shore: flags.includes("shore"),
    crew: flags.includes("crew"),
    names: flags.includes("names"),
    trust: trust >= crossingRules.trust,
  };
}

function endingFor(state: SignalState, finalChoice: number): SignalEnding {
  const status = crossingStatus(state);
  if (finalChoice === 0 && Object.values(status).every(Boolean)) return "crossing";
  if (finalChoice === 1 && status.window && status.shore && state.radio >= crossingRules.crewRadio) return "relay";
  if (state.flags.includes("shelter") && state.trust >= crossingRules.shelterTrust) return "shelter";
  return state.flags.includes("ledger") ? "record" : "dark";
}

export function evaluateSignalRoute(input: readonly number[]): SignalRun | null {
  if (input.length > signalLength) return null;
  let state = start;
  const steps: SignalStep[] = [];
  for (const option of input) {
    const scene = sceneAt(steps.length, state);
    if (!scene || !Number.isInteger(option)) return null;
    const choices: readonly SignalChoice[] = signalScenes[scene].choices;
    const choice = choices[option];
    if (!choice || (choice.requires && !state.flags.includes(choice.requires))) return null;
    const nextFlags = choice.sets && !state.flags.includes(choice.sets) ? [...state.flags, choice.sets] : state.flags;
    state = {
      minutes: state.minutes + choice.minutes,
      radio: Math.max(0, Math.min(signalLimit.radio, state.radio + (choice.radio ?? 0))),
      trust: Math.max(0, Math.min(signalLimit.trust, state.trust + (choice.trust ?? 0))),
      flags: nextFlags,
    };
    steps.push({ scene, option, choice, state });
  }
  const scene = sceneAt(steps.length, state);
  return { steps, state, scene, ending: scene === null ? endingFor(state, steps[signalLength - 1].option) : null };
}

export function encodeSignalRoute(route: readonly number[]) {
  return `${signalVersion}.${route.join("")}`;
}

export function decodeSignalRoute(value: unknown): number[] | null {
  if (typeof value !== "string" || !value.startsWith(`${signalVersion}.`)) return null;
  const choices = value.slice(2);
  if (choices.length > signalLength || /[^012]/.test(choices)) return null;
  const route = [...choices].map(Number);
  return evaluateSignalRoute(route) ? route : null;
}

export function parseSignalSave(raw: string | null): SignalSave {
  try {
    const snapshot = JSON.parse(raw ?? "null");
    if (!snapshot || snapshot.version !== signalVersion) return emptySignalSave;
    const route = decodeSignalRoute(snapshot.route) ?? [];
    const endings: SignalSave["endings"] = {};
    for (const id of Object.keys(signalEndings) as SignalEnding[]) {
      const decoded = decodeSignalRoute(snapshot.endings?.[id]);
      if (decoded && evaluateSignalRoute(decoded)?.ending === id) endings[id] = decoded;
    }
    return { route, endings };
  } catch {
    return emptySignalSave;
  }
}

export function serializeSignalSave(save: SignalSave): string {
  return JSON.stringify({
    version: signalVersion,
    route: encodeSignalRoute(save.route),
    endings: Object.fromEntries(Object.entries(save.endings).map(([id, route]) => [id, encodeSignalRoute(route)])),
  });
}
