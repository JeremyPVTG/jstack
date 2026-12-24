#!/usr/bin/env python3
"""Search a j-research vault checkout by keyword and flag the pages that need re-verifying.

Ranks pages by BM25 (title words weighted, wiki pages above raw captures, superseded pages
demoted), like the vault server's `search`. Each hit prints its path, then its review date and:
  STALE       the page is past its volatility window: re-verify the claims you rely on
  UNDATED     its review date or volatility is missing or invalid: treat it as stale
  SUPERSEDED  another page replaces it: read that one instead

Exit codes: 0 with hits, 1 without, 2 on a usage error.

Usage: vault_search.py VAULT WORD... [--limit N] [--today YYYY-MM-DD]
"""
import argparse
from collections import Counter
from datetime import date
import math
from pathlib import Path
import re
import sys

sys.path.insert(0, str(Path(__file__).resolve().parent))
from vault_lint import WINDOWS, frontmatter, list_field, parse_date  # noqa: E402

TOKEN = re.compile(r'\w+')
K1, B = 1.2, 0.75


def tokens(text):
    return TOKEN.findall(text.lower())


def load(vault):
    """Text of every wiki page and raw capture, by path from the vault root."""
    paths = (p for folder in ('wiki', 'raw') for p in (vault / folder).rglob('*.md'))
    return {p.relative_to(vault).as_posix(): p.read_text(encoding='utf-8', errors='replace') for p in paths
            if not any(part.startswith('.') for part in p.relative_to(vault).parts)}


def successors(files):
    """Page name (lower case) -> the page that lists it under `supersedes`."""
    found = {}
    for path, text in files.items():
        if path.startswith('wiki/'):
            for target in list_field(text, 'supersedes'):
                found[target.removesuffix('.md').rsplit('/', 1)[-1].lower()] = path
    return found


def status(path, text, replaced_by, today):
    """The line under a hit: how old the page is and whether it can be relied on."""
    fields = frontmatter(text) or {}
    if path.startswith('raw/'):
        return f'captured {fields.get("captured") or "unknown"} (source as it was then)'
    reviewed, window = parse_date(fields.get('reviewed', '')), WINDOWS.get(fields.get('volatility'))
    if reviewed is None or window is None:
        line = 'UNDATED: no valid review date, re-verify before relying on it'
    else:
        line = f'reviewed {reviewed}, {fields["volatility"]} volatility'
        over = (today - reviewed).days - window
        if over > 0:
            line = f'STALE by {over} days: re-verify before relying on it ({line})'
    return f'SUPERSEDED by {replaced_by}: read that instead. {line}' if replaced_by else line


def search(files, query, limit, today):
    """[(path, status line, snippet)] for the best matches, best first."""
    terms = list(dict.fromkeys(tokens(query)))
    docs = []
    for path, text in files.items():
        title = Path(path).stem
        words = tokens(title) * 3 + tokens(text)
        docs.append((path, text, Counter(words), len(words)))
    average = sum(length for *_, length in docs) / max(len(docs), 1)
    found_in = {term: sum(term in counts for _, _, counts, _ in docs) for term in terms}
    replaced = successors(files)
    hits = []
    for path, text, counts, length in docs:
        score = 0.0
        for term in terms:
            tf = counts.get(term, 0)
            if tf:
                idf = math.log(1 + (len(docs) - found_in[term] + 0.5) / (found_in[term] + 0.5))
                score += idf * tf * (K1 + 1) / (tf + K1 * (1 - B + B * length / average))
        if not score:
            continue
        by = replaced.get(Path(path).stem.lower()) if path.startswith('wiki/') else None
        score *= (1.5 if path.startswith('wiki/') else 1) * (0.5 if by else 1)
        hits.append((score, path, text, by))
    hits.sort(key=lambda hit: (-hit[0], hit[1]))
    results = []
    for _, path, text, by in hits[:limit]:
        body = re.sub(r'\A---\n.*?\n---\n', '', text, flags=re.S)
        lower = body.lower()
        at = min((i for i in (lower.find(term) for term in terms) if i >= 0), default=0)
        results.append((path, status(path, text, by, today), ' '.join(body[max(0, at - 60):at + 180].split())))
    return results


def main(argv):
    parser = argparse.ArgumentParser(description='Search a vault checkout and flag stale pages.')
    parser.add_argument('vault', type=Path)
    parser.add_argument('words', nargs='+')
    parser.add_argument('--limit', type=int, default=8)
    parser.add_argument('--today', type=date.fromisoformat, default=date.today())
    args = parser.parse_args(argv)
    vault = args.vault.expanduser()
    if not (vault / 'index.md').exists():
        print(f'Not a vault (no index.md): {vault}', file=sys.stderr)
        return 2
    results = search(load(vault), ' '.join(args.words), args.limit, args.today)
    for path, line, snippet in results:
        print(f'{path}\n  {line}\n  {snippet}')
    if not results:
        print('No matches. Try other words.')
    return 0 if results else 1


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
