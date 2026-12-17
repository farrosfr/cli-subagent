# Spec: Markdown Blog Linter (`linter.js` + `cli.js`)

Build a zero-dependency Node.js ES module linter for Markdown blog posts.

## Rules to check (`lintMarkdown(content, baseDir)`)
1. **Frontmatter `title`**: must exist and be `<= 60` characters.
2. **Frontmatter `description`**: must exist and be `<= 160` characters.
3. **No em dashes**: flag any line containing `—` (U+2014).
4. **Relative images**: for any `![...](path)` where `path` does not start with `http://` or `https://`, check if `path` exists inside `baseDir` (when `baseDir` is provided).

## Exports (`linter.js`)
- `export function lintMarkdown(content, baseDir = null)` -> returns `{ ok: boolean, titleLength: number, descriptionLength: number, issues: string[] }`.

## CLI (`cli.js`)
- Usage: `node cli.js <path-to-markdown-file>`
- Prints a concise report of title/description lengths and any issues. Exits `0` if `ok` is true, `1` otherwise.
