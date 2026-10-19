/** A forwarded, expected shutdown is not a failed deployment. */
export function serviceExitCode(code, signal, forwarded) {
  if (Number.isInteger(code)) return code;
  return forwarded && (signal === 'SIGTERM' || signal === 'SIGINT') ? 0 : 1;
}
