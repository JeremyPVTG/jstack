#!/usr/bin/env python3
"""Check a data report's text against the results its code produced.

Usage: report_check.py REPORT.txt RESULTS.json

RESULTS.json:
{
  "figures": {
    "legacy_error": {"value": 22.98, "unit": "%", "n": 24, "population": "24 series, 14 windows", "source": "score.py"}
  },
  "comparisons": [{"a": "legacy_error", "b": "new_error", "differs": "only when the bases differ on purpose: why"}],
  "stated": {"2,400": "reference house size, from the cited study"}
}

Prints one line per problem and exits 1 if there are any. It cannot tell whether a figure is right,
only whether it is recorded, comparable and explained. A two-digit number can match by chance.
Prefer the report's source text: text taken from a PDF also holds chart labels.
"""
import json
from pathlib import Path
import re
import sys

NUMBER = re.compile(r'(?<![\w.,/#-])[-\u2212]?\d[\d,]*(?:\.\d+)?(?![\w/]|\.\d)')
SELLING = ['game-changer', 'unlock', 'key insight', 'actionable insight', 'leverage', 'cutting-edge', 'deep dive', 'data-driven', 'powerful insight']
SECTIONS = {'data': r'\bdata\b', 'method': r'\bmethods?\b', 'limitations': r'\blimitations?\b', 'sources': r'\b(sources|references)\b'}


def plain(text):
    """The text a reader sees: no code blocks, link targets or bare addresses."""
    text = re.sub(r'```.*?```', ' ', text, flags=re.S)
    text = re.sub(r'\]\([^)]*\)', ']', text)
    text = re.sub(r'https?://\S+', ' ', text)
    return re.sub(r'^[ \t#\f]*\d+(?:\.\d+)+(?=[ \t]+[A-Z])', '', text, flags=re.M)  # section numbers


def forms(value):
    """The scales a recorded value may be written in: as is, a share as percent, a large value in thousands and up."""
    return [value] + ([value * 100] if abs(value) <= 1 else []) + [value / size for size in (1e3, 1e6, 1e9) if abs(value) >= size]


def matches(token, value):
    """True when token is value at the precision token is written with (1,140 matches 1,137)."""
    digits = token.replace(',', '').replace('\u2212', '-')
    wanted = float(digits)
    if '.' in digits:
        step = 10.0 ** -len(digits.split('.')[1])
    else:
        bare = digits.lstrip('-')
        step = 10.0 ** (len(bare) - len(bare.rstrip('0'))) if wanted else 1.0
    return any(abs(abs(form) - abs(wanted)) <= step / 2 + 1e-9 for form in forms(value))


def check(text, results):
    problems, figures = [], results.get('figures', {})
    for name, figure in figures.items():
        missing = [key for key in ('value', 'population', 'source') if figure.get(key) in (None, '')]
        if missing:
            problems.append(f'figure {name}: no {", ".join(missing)}')
    for pair in results.get('comparisons', []):
        sides = [figures.get(pair.get(key)) for key in ('a', 'b')]
        label = f'comparison {pair.get("a")} / {pair.get("b")}'
        if None in sides:
            problems.append(f'{label}: figure not recorded')
            continue
        for key in ('population', 'n', 'unit'):
            if sides[0].get(key) != sides[1].get(key) and not pair.get('differs'):
                problems.append(f'{label}: {key} differs ({sides[0].get(key)} against {sides[1].get(key)})')
    body, stated, seen = plain(text), results.get('stated', {}), set()
    values = [figure['value'] for figure in figures.values() if isinstance(figure.get('value'), (int, float))]
    for number in NUMBER.finditer(body):
        token = number.group().rstrip(',')
        amount = float(token.replace(',', '').replace('\u2212', '-'))
        year = re.fullmatch(r'(19|20)\d\d', token)
        if token in seen or token in stated or year or (amount == int(amount) and abs(amount) <= 12):
            continue
        seen.add(token)
        if not any(matches(token, value) for value in values):
            context = ' '.join(body[max(0, number.start() - 40):number.end() + 25].split())
            problems.append(f'number {token} is not in the results: "...{context}..."')
    lower = body.lower()
    problems += [f'selling phrase: {phrase}' for phrase in SELLING if phrase in lower]
    problems += [f'no {name} section or mention' for name, pattern in SECTIONS.items() if not re.search(pattern, lower)]
    return problems


def main(argv):
    if len(argv) != 3:
        print(__doc__.strip())
        return 2
    results = json.loads(Path(argv[2]).read_text(encoding='utf-8'))
    problems = check(Path(argv[1]).read_text(encoding='utf-8'), results)
    print('\n'.join(problems) if problems else 'No problems found.')
    return 1 if problems else 0


if __name__ == '__main__':
    sys.exit(main(sys.argv))
