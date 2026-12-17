# Multi-Agent Demo (`md-lint-demo`)

A simple zero-dependency Markdown blog linter built by **AGY** orchestrating **OpenCode CLI** and **Codex CLI** as external subagents.

## Who Built What

- **AGY (Orchestrator):** Created `package.json`, `SPEC.md`, coordinated both CLI workers, applied Codex's quote-parsing review fix, and ran final verification.
- **OpenCode CLI (`opencode/deepseek-v4.1-flash-free`):** Implemented `linter.js` and `cli.js` from `SPEC.md`.
- **Codex CLI (`gpt-6-luna`):** Reviewed `linter.js` and `cli.js` (`codex-review.md`) and generated the 12-test suite in `linter.test.js`.

## Usage

```powershell
# Run unit tests
npm test

# Lint a Markdown article
node cli.js ..\article\2\index.md
```
