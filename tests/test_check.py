import importlib.util
import unittest
from pathlib import Path

SPEC = importlib.util.spec_from_file_location('check', Path(__file__).resolve().parents[1] / 'scripts/check.py')
check = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(check)


class Anchors(unittest.TestCase):
    def test_punctuation_numbers_and_code_marks(self):
        text = '# 1. List the threads\n## `gate` and *settle*, then stop?\n### Whose thread it is ###\n'
        self.assertEqual(check.anchors(text), {'1-list-the-threads', 'gate-and-settle-then-stop', 'whose-thread-it-is'})

    def test_links_and_repeated_headings(self):
        text = '## [Launch](x.md)\n## Launch\n## Launch\n'
        self.assertEqual(check.anchors(text), {'launch', 'launch-1', 'launch-2'})

    def test_headings_inside_a_fence_do_not_count(self):
        text = '````md\n```\n## Hidden\n```\n````\n## Shown\n'
        self.assertEqual(check.anchors(text), {'shown'})


if __name__ == '__main__':
    unittest.main()
