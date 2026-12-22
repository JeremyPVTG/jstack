#!/bin/bash
# Commit local vault changes, bring in the remote, and push.
# Safe to run on a schedule. Refuses to commit when iCloud has evicted files
# (they would look deleted) or when an unusual number of files disappear.
# With paths after --, commits only those files, so runs sharing one checkout do not commit each other's work.
# Usage: vault_sync.sh VAULT [MAX_DELETIONS] [-- PATH...]
set -u
vault="${1:?usage: vault_sync.sh VAULT [MAX_DELETIONS] [-- PATH...]}"
shift
max_deletions=5
if [ $# -gt 0 ] && [ "$1" != "--" ]; then max_deletions="$1"; shift; fi
if [ $# -gt 0 ]; then
  [ "$1" = "--" ] && [ $# -gt 1 ] || { echo "usage: vault_sync.sh VAULT [MAX_DELETIONS] [-- PATH...]" >&2; exit 2; }
  shift
fi
log() { printf '%s %s\n' "$(date -u +%Y-%m-%dT%H:%M:%SZ)" "$*"; }

cd "$vault" || { log "cannot enter $vault"; exit 1; }
why=$(git rev-parse --git-dir 2>&1 >/dev/null) || { log "not a git work tree: ${why:-unknown}"; exit 1; }

if [ -n "$(git status --porcelain --untracked-files=no | grep '^.U\|^U' || true)" ] || [ -d "$(git rev-parse --git-dir)/rebase-merge" ] || [ -d "$(git rev-parse --git-dir)/rebase-apply" ]; then
  log "unresolved conflict or rebase in progress; resolve it by hand"; exit 1
fi

evicted=$(find . -path ./.git -prune -o -name '.*.icloud' -print | head -5)
if [ -n "$evicted" ]; then
  log "iCloud placeholders present, not syncing: $(echo "$evicted" | tr '\n' ' ')"; exit 0
fi

deleted=$(git ls-files --deleted | wc -l | tr -d ' ')
if [ "$deleted" -gt "$max_deletions" ]; then
  log "$deleted tracked files missing (limit $max_deletions), not syncing"; exit 1
fi

# One sync at a time in a checkout: a second waits, and a lock left by a killed run expires.
lock="$(git rev-parse --absolute-git-dir)/vault-sync.lock"
find "$lock" -maxdepth 0 -mmin +10 -exec rmdir {} \; 2>/dev/null
waited=0
until mkdir "$lock" 2>/dev/null; do
  [ "$waited" -ge 60 ] && { log "another sync is still running ($lock)"; exit 1; }
  sleep 1; waited=$((waited + 1))
done
trap 'rmdir "$lock" 2>/dev/null' EXIT

if [ $# -gt 0 ]; then
  git reset -q && git add -- "$@" || { log "cannot add the named paths"; exit 1; }
else
  git add -A
fi
if ! git diff --cached --quiet; then
  git commit -q -m "Sync from $(hostname | cut -d. -f1) $(date -u +%Y-%m-%dT%H:%MZ)" || { log "commit failed"; exit 1; }
fi

# Name the remote branch in full, so neither the pull configuration nor a concurrent fetch changes what is merged.
git fetch -q origin +refs/heads/main:refs/remotes/origin/main || { log "fetch failed; local commits kept"; exit 1; }
if ! git merge-base --is-ancestor origin/main HEAD; then
  # Rebase needs a clean tree. When it cannot run or conflicts, a merge may still be clean.
  if ! git rebase -q origin/main 2>/dev/null; then
    git rebase --abort 2>/dev/null
    if ! git merge -q --no-edit origin/main; then
      git merge --abort 2>/dev/null
      log "merge conflicted; local commits kept, resolve by hand"; exit 1
    fi
  fi
fi
git push -q origin HEAD:main || { log "push failed"; exit 1; }
log "synced $(git rev-parse --short HEAD)"
