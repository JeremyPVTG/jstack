"""vault_sync.sh against a throwaway remote and two clones of it."""
import os
import subprocess
import tempfile
import unittest
from pathlib import Path

SCRIPT = Path(__file__).resolve().parents[1] / 'skills/j-research/scripts/vault_sync.sh'
ENV = {**os.environ, 'GIT_CONFIG_GLOBAL': os.devnull, 'GIT_CONFIG_NOSYSTEM': '1',
       'GIT_AUTHOR_NAME': 't', 'GIT_AUTHOR_EMAIL': 't@example.com',
       'GIT_COMMITTER_NAME': 't', 'GIT_COMMITTER_EMAIL': 't@example.com'}


def git(where, *args):
    done = subprocess.run(['git', '-C', str(where), *args], capture_output=True, text=True, env=ENV)
    assert done.returncode == 0, done.stderr
    return done.stdout.strip()


class VaultSync(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.dir = Path(tmp.name)
        self.remote = self.dir / 'remote.git'
        git(self.dir, 'init', '-q', '--bare', '-b', 'main', str(self.remote))
        self.mine = self.clone('mine')
        self.write(self.mine, 'index.md', '# Index\n')
        git(self.mine, 'add', '-A')
        git(self.mine, 'commit', '-q', '-m', 'start')
        git(self.mine, 'push', '-q', 'origin', 'main')
        self.theirs = self.clone('theirs')

    def clone(self, name):
        git(self.dir, 'clone', '-q', str(self.remote), name)
        git(self.dir / name, 'checkout', '-q', '-B', 'main')
        return self.dir / name

    def write(self, where, name, text):
        (where / name).write_text(text)

    def sync(self, where, *args):
        done = subprocess.run(['bash', str(SCRIPT), str(where), *args], capture_output=True, text=True, env=ENV)
        return done.returncode, done.stdout + done.stderr

    def on_remote(self, name):
        return git(self.remote, 'show', f'main:{name}')

    def test_named_paths_commit_only_those_files(self):
        self.write(self.mine, 'a.md', 'a')
        self.write(self.mine, 'b.md', 'another run is still writing this')
        code, out = self.sync(self.mine, '--', 'a.md')
        self.assertEqual(code, 0, out)
        self.assertEqual(git(self.mine, 'show', '--name-only', '--format=', 'HEAD'), 'a.md')
        self.assertEqual(git(self.mine, 'status', '--porcelain'), '?? b.md')

    def test_named_paths_sync_while_another_tracked_file_is_dirty_and_the_remote_moved(self):
        self.write(self.theirs, 'c.md', 'c')
        self.assertEqual(self.sync(self.theirs)[0], 0)
        self.write(self.mine, 'a.md', 'a')
        self.write(self.mine, 'index.md', '# Index\nhalf written\n')
        code, out = self.sync(self.mine, '--', 'a.md')
        self.assertEqual(code, 0, out)
        self.assertEqual((self.on_remote('a.md'), self.on_remote('c.md')), ('a', 'c'))
        self.assertEqual((self.mine / 'index.md').read_text(), '# Index\nhalf written\n')
        self.assertEqual(self.on_remote('index.md'), '# Index')

    def test_a_pull_configuration_that_names_several_branches_still_syncs(self):
        self.write(self.theirs, 'c.md', 'c')
        self.assertEqual(self.sync(self.theirs)[0], 0)
        git(self.theirs, 'push', '-q', 'origin', 'HEAD:other')
        git(self.mine, 'config', 'branch.main.remote', 'origin')
        git(self.mine, 'config', '--replace-all', 'branch.main.merge', 'refs/heads/main')
        git(self.mine, 'config', '--add', 'branch.main.merge', 'refs/heads/other')
        self.write(self.mine, 'a.md', 'a')
        code, out = self.sync(self.mine)
        self.assertEqual(code, 0, out)
        self.assertEqual((self.on_remote('a.md'), self.on_remote('c.md')), ('a', 'c'))

    def test_a_real_conflict_keeps_the_local_commit_and_leaves_no_merge_open(self):
        self.write(self.theirs, 'index.md', 'theirs\n')
        self.assertEqual(self.sync(self.theirs)[0], 0)
        self.write(self.mine, 'index.md', 'mine\n')
        code, out = self.sync(self.mine)
        self.assertEqual(code, 1)
        self.assertIn('conflicted', out)
        self.assertEqual(git(self.mine, 'show', 'HEAD:index.md'), 'mine')
        self.assertEqual(git(self.mine, 'status', '--porcelain'), '')
        self.assertFalse((self.mine / '.git/vault-sync.lock').exists())

    def test_a_bare_separator_is_a_usage_error(self):
        code, out = self.sync(self.mine, '--')
        self.assertEqual(code, 2)
        self.assertIn('usage', out)


if __name__ == '__main__':
    unittest.main()
