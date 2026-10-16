export const conceptIds = ["constraints", "evidence", "uncertainty", "trade-offs", "iteration", "boundaries"] as const;
export function validConceptHash(hash: string) {
  return conceptIds.some(id => hash === `#concept=${id}`) ? hash : "";
}
export function conceptHashSnapshot() { return validConceptHash(window.location.hash); }
export function subscribeConceptHash(notify: () => void) {
  window.addEventListener("hashchange", notify);
  return () => window.removeEventListener("hashchange", notify);
}
