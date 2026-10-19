/** Quote CSV cells and keep spreadsheet formula prefixes inert. */
export function csvRow(values: readonly (string | number)[]) {
  return values.map(value => {
    let text = String(value);
    if (typeof value === "string" && /^\s*[=+\-@]/.test(text)) text = "'" + text;
    return '"' + text.replaceAll('"', '""') + '"';
  }).join(",");
}
