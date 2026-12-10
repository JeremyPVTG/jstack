# Vault access

Use the first that is available.

1. **Direct access** through a vault checkout. This is the normal route.
   - **Checkout.** Use the local folder (`$J_RESEARCH_VAULT`, else `research_vault` in `~/.config/jstack/config.json`) if set: in a git work tree, run `git pull --rebase --autostash` first; a folder without git is used as is, with no pull or push. Otherwise clone the repository named by `$J_RESEARCH_VAULT_REPO`, else `research_vault_repo` (`owner/name`) in the same config, with `gh repo clone <repo> <dir>` into a new temporary directory (the session's scratch directory if the host has one), and remove it at the end of the run, unless the push failed: then keep it and report its path.
   - **Read.** Read its `AGENTS.md` before writing. Search with `rg` and open each page before citing it.
   - **Write by hand.** Write captures and pages as files following `AGENTS.md`. Add one line per new page to `index.md` under its type's heading, append one line to `log.md` in the `AGENTS.md` format, run `python3 scripts/vault_lint.py <checkout>` from the skill's directory and fix every error, then, in a git work tree, push with `scripts/vault_sync.sh <checkout>` and check that it printed `synced`.
2. **Vault server**, when no checkout is possible (no local folder, and no `gh` access to the repository) and an MCP server with tools named `guide`, `search`, `read`, `write_page`, `add_to_index`, `capture_source`, `append_log`, `lint` is configured ([vault-server](../../../vault-server/)). Call `guide` once for the rules. Use `search` and `read` to find pages, `capture_source` for raw sources, `write_page` (with the `sha` from `read`) for wiki pages, `add_to_index` to list each new page in the index, then `append_log` and `lint`. Add index lines one at a time with `add_to_index`.
3. **Neither**: research without a vault and offer once to create one from [the template](../assets/vault/).
