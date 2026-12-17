- `join(baseDir, path)` can resolve `../` paths outside `baseDir`, so a relative image can pass by pointing outside the blog directory.
- The image regex misses common Markdown forms such as reference-style images, paths with spaces, and nested parentheses; it can also treat image syntax inside code blocks as an image.
- Frontmatter parsing accepts only a simple key/value subset, and strips leading or trailing quote characters independently. Valid YAML values with comments, multiline strings, or embedded quotes may be parsed incorrectly.
- The linter checks for an em dash anywhere in the content, including code and frontmatter; confirm that this matches the intended scope.

```javascript
import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { lintMarkdown } from "./linter.js";

function post(frontmatter = "", body = "") {
  return `---\n${frontmatter}\n---\n${body}`;
}

test("accepts valid frontmatter and reports character lengths", () => {
  const result = lintMarkdown(
    post("title: A title\ndescription: A short description"),
  );

  assert.deepEqual(result, {
    ok: true,
    titleLength: 7,
    descriptionLength: 20,
    issues: [],
  });
});

test("reports missing frontmatter and missing required fields", () => {
  const noFrontmatter = lintMarkdown("# Post");
  assert.equal(noFrontmatter.ok, false);
  assert.equal(noFrontmatter.titleLength, 0);
  assert.equal(noFrontmatter.descriptionLength, 0);
  assert.deepEqual(noFrontmatter.issues, [
    "Missing frontmatter `title`.",
    "Missing frontmatter `description`.",
  ]);

  const missingFields = lintMarkdown(post("author: Alex"));
  assert.deepEqual(missingFields.issues, [
    "Missing frontmatter `title`.",
    "Missing frontmatter `description`.",
  ]);
});

test("accepts title and description at their maximum lengths", () => {
  const result = lintMarkdown(
    post(`title: ${"t".repeat(60)}\ndescription: ${"d".repeat(160)}`),
  );

  assert.equal(result.ok, true);
  assert.equal(result.titleLength, 60);
  assert.equal(result.descriptionLength, 160);
  assert.deepEqual(result.issues, []);
});

test("reports title and description lengths above their limits", () => {
  const result = lintMarkdown(
    post(`title: ${"t".repeat(61)}\ndescription: ${"d".repeat(161)}`),
  );

  assert.equal(result.ok, false);
  assert.equal(result.titleLength, 61);
  assert.equal(result.descriptionLength, 161);
  assert.deepEqual(result.issues, [
    "Frontmatter `title` is 61 chars (max 60).",
    "Frontmatter `description` is 161 chars (max 160).",
  ]);
});

test("trims surrounding whitespace from frontmatter values", () => {
  const result = lintMarkdown(post("title:   Hello  \ndescription:  Words   "));

  assert.equal(result.titleLength, 5);
  assert.equal(result.descriptionLength, 5);
  assert.equal(result.ok, true);
});

test("accepts CRLF frontmatter and content", () => {
  const result = lintMarkdown(
    "---\r\ntitle: Hello\r\ndescription: Words\r\n---\r\nBody\r\n",
  );

  assert.equal(result.ok, true);
  assert.equal(result.titleLength, 5);
  assert.equal(result.descriptionLength, 5);
});

test("reports each em dash with its one-based line number", () => {
  const result = lintMarkdown(
    post("title: Hello\ndescription: Words", "First\nA — dash\nAnother — dash"),
  );

  assert.deepEqual(result.issues, [
    "Em dash found on line 5.",
    "Em dash found on line 6.",
  ]);
});

test("does not mistake hyphens for em dashes", () => {
  const result = lintMarkdown(post("title: Hello\ndescription: Words", "A - B"));

  assert.equal(result.ok, true);
  assert.deepEqual(result.issues, []);
});

test("checks existing relative images when a base directory is provided", () => {
  const baseDir = mkdtempSync(join(tmpdir(), "markdown-linter-"));
  try {
    writeFileSync(join(baseDir, "image.png"), "image");
    const result = lintMarkdown(
      post("title: Hello\ndescription: Words", "![Alt](image.png)"),
      baseDir,
    );

    assert.equal(result.ok, true);
    assert.deepEqual(result.issues, []);
  } finally {
    rmSync(baseDir, { recursive: true, force: true });
  }
});

test("reports missing relative images when a base directory is provided", () => {
  const baseDir = mkdtempSync(join(tmpdir(), "markdown-linter-"));
  try {
    const result = lintMarkdown(
      post("title: Hello\ndescription: Words", "![Alt](missing.png)"),
      baseDir,
    );

    assert.deepEqual(result.issues, ["Missing image: missing.png"]);
    assert.equal(result.ok, false);
  } finally {
    rmSync(baseDir, { recursive: true, force: true });
  }
});

test("ignores HTTP and HTTPS image URLs", () => {
  const result = lintMarkdown(
    post(
      "title: Hello\ndescription: Words",
      "![One](http://example.com/a.png)\n![Two](https://example.com/b.png)",
    ),
    join(tmpdir(), "does-not-need-to-exist"),
  );

  assert.equal(result.ok, true);
  assert.deepEqual(result.issues, []);
});

test("does not check image paths when baseDir is omitted", () => {
  const result = lintMarkdown(
    post("title: Hello\ndescription: Words", "![Alt](missing.png)"),
  );

  assert.equal(result.ok, true);
  assert.deepEqual(result.issues, []);
});

test("checks images in nested directories", () => {
  const baseDir = mkdtempSync(join(tmpdir(), "markdown-linter-"));
  try {
    mkdirSync(join(baseDir, "images"), { recursive: true });
    writeFileSync(join(baseDir, "images", "post.png"), "image");
    const result = lintMarkdown(
      post("title: Hello\ndescription: Words", "![Alt](images/post.png)"),
      baseDir,
    );

    assert.equal(result.ok, true);
  } finally {
    rmSync(baseDir, { recursive: true, force: true });
  }
});
```