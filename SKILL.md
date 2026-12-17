---
name: cli-subagent
description: Delegate implementation, code review, and test generation to local OpenCode CLI (free models) and OpenAI Codex CLI while keeping your main agent (Antigravity, Claude Code, Cursor, Windsurf, or Codex) as orchestrator and verifier. Use when saving quota, splitting work across multiple CLI models, or orchestrating external CLI subagents.
---

# CLI Subagent (OpenCode + Codex CLI)

Use any primary AI coding agent (**Antigravity**, **Claude Code**, **Cursor**, **Windsurf**, or **Codex**) as the **orchestrator**, and delegate heavy coding, reviews, and test generation to local CLI workers (`opencode` and `codex`).

## Role Split & Target Ratio

- **Main Agent / Orchestrator (~20-30%):** Write `SPEC.md` or task boundaries, delegate to workers, integrate patches, and run final tests/verification.
- **OpenCode CLI (~50-60%):** Bulk implementation, scaffolding, boilerplate, refactors, and first drafts directly in the workspace using free models.
- **Codex CLI (~15-25%):** Code reviews, edge-case checks, tricky debugging, and unit test generation.

*(If **Codex** is your main orchestrator, delegate bulk coding and first drafts to **OpenCode CLI** and keep final review/integration in Codex.)*

## Worker 1: OpenCode CLI (Implementation)

Run in the target project directory with closed stdin and an explicit model (`-m`):

**Windows PowerShell:**
```powershell
Set-Location "<project-dir>"
Remove-Item Env:OPENCODE_API_KEY -ErrorAction SilentlyContinue
$null | opencode run -m opencode/deepseek-v4.1-flash-free "<clear task referencing SPEC.md or target files>" 2>&1
```

**macOS / Linux (bash/zsh):**
```bash
cd "<project-dir>"
opencode run -m opencode/deepseek-v4.1-flash-free "<clear task referencing SPEC.md or target files>" < /dev/null
```

Notes:
- Always pass `-m <provider/model>` explicitly (run `opencode models` to list available models).
- If a run stalls, re-run with `--print-logs --log-level WARN` to inspect quota or API errors.

## Worker 2: Codex CLI (Review & Tests)

Use non-interactive `codex exec` with `--output-last-message` so the main agent can inspect and apply reviewed changes cleanly (avoids Windows write-sandbox hangs):

**Windows PowerShell:**
```powershell
Set-Location "<project-dir>"
$bundle = "=== file.js ===`n" + (Get-Content -Raw "file.js")
$bundle | codex exec -m gpt-6-luna --skip-git-repo-check --output-last-message "codex-review.md" "Do NOT run shell or file tools. Based ONLY on stdin: 1) list concrete bugs/edge cases, 2) output unit tests in a single fenced code block." 2>&1
```

**macOS / Linux (bash/zsh):**
```bash
cd "<project-dir>"
cat file.js | codex exec -m gpt-6-luna --skip-git-repo-check --output-last-message "codex-review.md" "Do NOT run shell or file tools. Based ONLY on stdin: 1) list concrete bugs/edge cases, 2) output unit tests in a single fenced code block."
```

Notes:
- Pin `-m <supported-model>` (e.g., `gpt-6-luna` for ChatGPT accounts) so Codex does not fall back to an unsupported model.
- Include `--skip-git-repo-check` when running outside a Git repository.

## Mandatory Final Verification

Never trust worker output blindly:
1. Inspect files written by OpenCode and review notes/tests from Codex.
2. Apply needed fixes cleanly.
3. Run the project's test suite or CLI verification command directly before reporting completion.
