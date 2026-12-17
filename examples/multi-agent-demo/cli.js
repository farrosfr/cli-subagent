import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { lintMarkdown } from "./linter.js";

const file = process.argv[2];

if (!file) {
  console.error("Usage: node cli.js <path-to-markdown-file>");
  process.exit(1);
}

let content;
try {
  content = readFileSync(file, "utf8");
} catch (err) {
  console.error(`Cannot read ${file}: ${err.message}`);
  process.exit(1);
}

const result = lintMarkdown(content, dirname(resolve(file)));

console.log(`title: ${result.titleLength} chars`);
console.log(`description: ${result.descriptionLength} chars`);
console.log(`issues: ${result.issues.length}`);
for (const issue of result.issues) console.log(`- ${issue}`);

process.exit(result.ok ? 0 : 1);
