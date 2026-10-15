export const minuteSnapshot = () => Math.floor(Date.now() / 60000) * 60000;
export const minuteServerSnapshot = () => 0;
export function subscribeMinute(listener: () => void) {
  const tick = () => { if (!document.hidden) listener(); };
  const timer = window.setInterval(tick, 1000);
  document.addEventListener("visibilitychange", tick);
  return () => { clearInterval(timer); document.removeEventListener("visibilitychange", tick); };
}
