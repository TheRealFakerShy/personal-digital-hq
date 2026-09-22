import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";

const extensions = /\.(?:css|json|md|mdx|mjs|ts|tsx)$/;
const immutableMarkdownArchives = new Set(["docs/Personal_Digital_HQ_Execution_Blueprint_v0.2.md"]);
const files = execFileSync("git", ["ls-files", "--cached", "--others", "--exclude-standard"], { encoding: "utf8" })
  .trim()
  .split("\n")
  .filter((file) => extensions.test(file) && existsSync(file));
const errors = [];

for (const file of files) {
  const content = readFileSync(file, "utf8");
  if (!content.endsWith("\n")) errors.push(`${file}: missing final newline`);
  content.split("\n").forEach((line, index) => {
    const preservedHardBreak = immutableMarkdownArchives.has(file) && /[^ ] {2}$/.test(line);
    if (/[ \t]+$/.test(line) && !preservedHardBreak) errors.push(`${file}:${index + 1}: trailing whitespace`);
    if (/\t/.test(line)) errors.push(`${file}:${index + 1}: tab indentation`);
  });
}

if (errors.length) {
  console.error(errors.join("\n"));
  process.exitCode = 1;
} else {
  console.log(`Formatting baseline passed for ${files.length} text files.`);
}
