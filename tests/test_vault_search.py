from pathlib import Path
import subprocess
import sys
import tempfile
import unittest

SCRIPT = Path(__file__).resolve().parents[1] / 'skills' / 'j-research' / 'scripts' / 'vault_search.py'


class VaultSearchTest(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.vault = Path(temp.name)
        (self.vault / 'wiki').mkdir()
        (self.vault / 'raw' / '2026-11').mkdir(parents=True)
        (self.vault / 'index.md').write_text('# Index\n', encoding='utf-8')

    def page(self, title, body, reviewed='2026-12-01', volatility='high', extra=''):
        text = f'---\ntype: topic\nreviewed: {reviewed}\nvolatility: {volatility}\nsources: []\n{extra}---\n# {title}\n{body}\n'
        (self.vault / 'wiki' / f'{title}.md').write_text(text, encoding='utf-8')

    def run_search(self, *args):
        return subprocess.run([sys.executable, str(SCRIPT), str(self.vault), *args, '--today', '2026-12-24'],
                              capture_output=True, encoding='utf-8')

    def test_flags_only_pages_past_their_window(self):
        self.page('Old', 'widget', reviewed='2026-11-23')
        self.page('Edge', 'widget', reviewed='2026-11-24')
        self.page('Slow', 'widget', reviewed='2026-11-01', volatility='medium')
        out = self.run_search('widget').stdout
        self.assertIn('wiki/Old.md\n  STALE by 1 days', out)
        self.assertIn('wiki/Edge.md\n  reviewed 2026-11-24', out)
        self.assertIn('wiki/Slow.md\n  reviewed 2026-11-01', out)

    def test_undated_page_is_not_presented_as_current(self):
        self.page('Broken', 'widget', reviewed='soon')
        self.assertIn('UNDATED', self.run_search('widget').stdout)

    def test_superseded_page_names_its_successor_and_ranks_below_it(self):
        self.page('First', 'widget')
        self.page('Second', 'widget', extra='supersedes:\n  - "[[First]]"\n')
        out = self.run_search('widget').stdout
        self.assertIn('SUPERSEDED by wiki/Second.md', out)
        self.assertLess(out.index('wiki/Second.md\n'), out.index('wiki/First.md\n'))

    def test_wiki_ranks_above_raw_and_raw_shows_capture_date(self):
        self.page('Page', 'widget')
        (self.vault / 'raw' / '2026-11' / 'Page.md').write_text(
            '---\nurl: https://example.com\ncaptured: 2026-11-02\nkind: docs\n---\n# Page\nwidget\n', encoding='utf-8')
        out = self.run_search('widget').stdout
        self.assertTrue(out.startswith('wiki/Page.md'))
        self.assertIn('captured 2026-11-02', out)

    def test_limit_and_exit_codes(self):
        self.page('One', 'widget')
        self.page('Two', 'widget')
        self.assertEqual(self.run_search('widget', '--limit', '1').stdout.count('wiki/'), 1)
        self.assertEqual(self.run_search('absent').returncode, 1)
        (self.vault / 'index.md').unlink()
        self.assertEqual(self.run_search('widget').returncode, 2)


if __name__ == '__main__':
    unittest.main()
