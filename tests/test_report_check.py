from pathlib import Path
import importlib.util
import unittest

ROOT = Path(__file__).resolve().parents[1]
SCRIPT = ROOT / 'skills' / 'j-data-report' / 'scripts' / 'report_check.py'
spec = importlib.util.spec_from_file_location('report_check', SCRIPT)
rc = importlib.util.module_from_spec(spec)
spec.loader.exec_module(rc)

TAIL = ' Data, method, limitations and sources follow.'


def figure(value, population='24 series', n=24, unit='%'):
    return {'value': value, 'population': population, 'n': n, 'unit': unit, 'source': 'score.py'}


class ReportCheckTest(unittest.TestCase):
    def test_a_comparison_across_different_populations_is_a_problem(self):
        results = {'figures': {'old': figure(22.079), 'new': figure(13.976, '28 series', 28)}, 'comparisons': [{'a': 'old', 'b': 'new'}]}
        problems = '\n'.join(rc.check('Error fell from 22.1% to 14.0%.' + TAIL, results))
        self.assertIn('population differs (24 series against 28 series)', problems)
        self.assertIn('n differs (24 against 28)', problems)

    def test_a_stated_reason_allows_a_difference(self):
        results = {'figures': {'old': figure(22.079), 'new': figure(13.976, '28 series', 28)}, 'comparisons': [{'a': 'old', 'b': 'new', 'differs': 'shows the published error'}]}
        self.assertEqual(rc.check('Error fell from 22.1% to 14.0%.' + TAIL, results), [])

    def test_like_for_like_passes(self):
        results = {'figures': {'old': figure(22.97), 'new': figure(18.95)}, 'comparisons': [{'a': 'old', 'b': 'new'}]}
        self.assertEqual(rc.check('Error fell from 23.0% to 18.9% over 24 series.' + TAIL, {**results, 'stated': {'24': 'series count'}, 'figures': {**results['figures'], 'new': figure(18.946)}}), [])

    def test_a_number_nobody_recorded_is_a_problem(self):
        problems = rc.check('The gap is $1,499 a home.' + TAIL, {'figures': {'gap': figure(1137)}})
        self.assertEqual(len(problems), 1)
        self.assertIn('number 1,499 is not in the results', problems[0])

    def test_rounding_and_scale(self):
        self.assertTrue(rc.matches('1,140', 1137))
        self.assertTrue(rc.matches('2.59', 2_594_000_000))
        self.assertTrue(rc.matches('56', 0.561))
        self.assertTrue(rc.matches('\u221294', -93.6))
        self.assertFalse(rc.matches('1,130', 1137))
        self.assertFalse(rc.matches('14.0', 14.99))

    def test_years_small_counts_and_link_targets_are_skipped(self):
        text = 'In 2025 we asked 3 sellers, see [the file](https://example.com/data/98765).' + TAIL
        self.assertEqual(rc.check(text, {'figures': {}}), [])

    def test_section_numbers_are_skipped(self):
        self.assertEqual(rc.check('4.13 Results\n## 14.2 Method' + TAIL, {'figures': {}}), [])

    def test_a_figure_without_a_source_or_population_is_a_problem(self):
        self.assertEqual(rc.check(TAIL, {'figures': {'x': {'value': 1}}}), ['figure x: no population, source'])

    def test_selling_phrases_and_missing_sections(self):
        problems = rc.check('A game-changer.', {'figures': {}})
        self.assertIn('selling phrase: game-changer', problems)
        self.assertIn('no limitations section or mention', problems)


if __name__ == '__main__':
    unittest.main()
