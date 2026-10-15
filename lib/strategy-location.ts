import { decodeStrategyState } from "@/lib/strategy-model";

/** Native chapter links must not reset an edited or shared experiment. */
export function createStrategyLocation() {
  let snapshot = "";
  return {
    getSnapshot: () => {
      const hash = window.location.hash;
      if (decodeStrategyState(hash)) snapshot = hash;
      else if (hash.startsWith("#lab=")) snapshot = "";
      return snapshot;
    },
    getServerSnapshot: () => "",
    subscribe: (notify: () => void) => {
      window.addEventListener("hashchange", notify);
      return () => window.removeEventListener("hashchange", notify);
    },
  };
}
