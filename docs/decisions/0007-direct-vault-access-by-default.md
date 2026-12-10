# 0007: Direct vault access by default

Date: 2026-12-10. Status: accepted. Supersedes the trigger and acknowledgement of [0006](0006-direct-vault-access.md).

## Context

[0006](0006-direct-vault-access.md) made direct access a fallback: the agent tried the vault server first and, when it failed, announced "The vault MCP server is not available" before using a vault checkout. On the owner's machines the vault is a local git checkout, already configured, so the server added a sign-in that non-interactive sessions cannot renew, an index that lags GitHub by up to 10 minutes, and an announcement on every run where it was missing. On 2026-12-10 the owner said the vault can be reached directly and the server is not needed.

## Decision

- **Direct access is the normal route.** j-research reads and writes through a vault checkout: pull, read the vault's `AGENTS.md`, search with `rg`, write by hand, `vault_lint.py`, `vault_sync.sh`. The temporary clone from 0006 stays for machines without a local checkout.
- **The vault server stays as an optional second route**, used only where no checkout is possible (no local folder and no `gh` access, as on a phone or a hosted chat). No probe call to it first.
- **No acknowledgement.** The agent no longer announces that the server is unavailable; the report's coverage line still says how the vault was reached.
- **vault-server/ stays in this repository**; retiring it is a separate decision.

## Rejected

- Removing the server from the skills: it is the only route on devices without a checkout or `gh`, and documenting it costs one list item.
- Keeping the server first: it fails in non-interactive sessions, which are most runs.

## Revisit when

- No device in use lacks a checkout: then remove the server route and decide on vault-server/.
- `rg` keyword search misses pages that the server's meaning search would have found often enough to matter.
