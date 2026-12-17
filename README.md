# cli-subagent

Use **OpenCode CLI** (free models) and **OpenAI Codex CLI** as external subagents from any AI coding agent (**Antigravity**, **Claude Code**, **Cursor**, **Windsurf**, or **Codex** itself).

Most coding agents lock built-in subagents to a single model provider and burn through your main quota on routine boilerplate. `cli-subagent` gives your primary agent a repeatable protocol for delegating bulk coding to OpenCode and code reviews/tests to Codex CLI, while keeping orchestration and final verification in your main agent.

## Recommended Work Ratio

| Role | Share | Responsibility |
| --- | --- | --- |
| **Main Agent (Orchestrator)** | **~20-30%** | Architecture, `SPEC.md`, delegating tasks, integrating edits, running tests |
| **OpenCode CLI (Free models)** | **~50-60%** | Bulk implementation, scaffolding, CRUD, refactors, first drafts |
| **Codex CLI (ChatGPT / OpenAI)** | **~15-25%** | Code reviews, edge-case checks, tricky debugging, unit tests |

## Prerequisites

- **OpenCode CLI:** `npm install -g opencode-ai` + `opencode auth login`
- **Codex CLI:** `npm install -g @openai/codex` + `codex login` (works with ChatGPT accounts, including Go)
- Node.js (for the included example project)

## Installation

### Google Antigravity (AGY)
Clone into your global skills directory:
```bash
cd ~/.gemini/config/skills/
git clone https://github.com/farrosfr/cli-subagent.git cli-subagent
```

### Claude Code
Copy `SKILL.md` into your Claude skills directory:
```bash
mkdir -p ~/.claude/skills/cli-subagent
cp SKILL.md ~/.claude/skills/cli-subagent/
```

### Codex CLI (as Orchestrator)
Copy `SKILL.md` into your Codex skills directory:
```bash
mkdir -p ~/.codex/skills/cli-subagent
cp SKILL.md ~/.codex/skills/cli-subagent/
```

### Cursor & Windsurf
Add the contents of `SKILL.md` to `.cursor/rules/cli-subagent.mdc` (or `.windsurfrules` / `AGENTS.md`).

## Example Project (`examples/multi-agent-demo`)

This repo includes a working zero-dependency Markdown blog linter built using this exact workflow:
- **Orchestrator (AGY):** Created `package.json` and `SPEC.md`, integrated fixes, verified tests.
- **OpenCode CLI (`opencode/deepseek-v4.1-flash-free`):** Implemented `linter.js` and `cli.js`.
- **Codex CLI (`gpt-6-luna`):** Reviewed the code (`codex-review.md`) and wrote the 13-test suite (`linter.test.js`).

Run the example locally:
```bash
cd examples/multi-agent-demo
npm test
```

## Contributing

Contributions are welcome and free for everyone! See [CONTRIBUTING.md](CONTRIBUTING.md) for guidelines and ideas.

## License

MIT License (c) 2026 Mochammad Farros Fatchur Roji (FarrosFR)
