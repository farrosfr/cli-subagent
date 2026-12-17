import { existsSync } from "node:fs";
import { join } from "node:path";

const FRONTMATTER = /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/;
const IMAGE = /!\[[^\]]*\]\(\s*([^)\s]+)(?:\s+"[^"]*")?\s*\)/g;

function parseFrontmatter(content) {
  const match = content.match(FRONTMATTER);
  if (!match) return {};
  const data = {};
  for (const line of match[1].split(/\r?\n/)) {
    const m = line.match(/^([A-Za-z0-9_-]+)\s*:\s*(.*)$/);
    if (m) {
      let val = m[2].trim();
      if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
        val = val.slice(1, -1);
      }
      data[m[1]] = val;
    }
  }
  return data;
}

export function lintMarkdown(content, baseDir = null) {
  const issues = [];
  const fm = parseFrontmatter(content);
  const title = fm.title ?? "";
  const description = fm.description ?? "";

  if (!fm.title) issues.push("Missing frontmatter `title`.");
  else if (title.length > 60) issues.push(`Frontmatter \`title\` is ${title.length} chars (max 60).`);

  if (!fm.description) issues.push("Missing frontmatter `description`.");
  else if (description.length > 160)
    issues.push(`Frontmatter \`description\` is ${description.length} chars (max 160).`);

  content.split(/\r?\n/).forEach((line, i) => {
    if (line.includes("\u2014")) issues.push(`Em dash found on line ${i + 1}.`);
  });

  if (baseDir) {
    for (const [, path] of content.matchAll(IMAGE)) {
      if (/^https?:\/\//.test(path)) continue;
      if (!existsSync(join(baseDir, path))) issues.push(`Missing image: ${path}`);
    }
  }

  return {
    ok: issues.length === 0,
    titleLength: title.length,
    descriptionLength: description.length,
    issues,
  };
}
