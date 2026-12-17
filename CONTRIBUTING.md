# Contributing to cli-subagent

Contributions are welcome! Feel free to open an issue or submit a pull request.

## Ideas for Contributions

- **More CLI workers:** Add tested delegation snippets for Gemini CLI, Claude Code CLI, Aider, Ollama, or local OpenAI-compatible gateways.
- **Cross-platform polish:** Test and refine macOS/Linux bash/zsh and Windows PowerShell commands.
- **More example projects:** Add small, self-contained demos under `examples/` showing real multi-agent delegation.
- **Troubleshooting notes:** Document model flags, sandbox behavior, or timeout fixes across CLI updates.

## How to Submit a PR

1. Fork this repository and create a branch (`git checkout -b feat/your-change`).
2. Keep `SKILL.md` concise and tested with real CLI commands.
3. If you touch `examples/multi-agent-demo`, run `npm test` to make sure all tests pass.
4. Open a pull request describing what you changed and which OS/CLI versions you tested on.
