# Thread lifecycle

Where a launched thread runs, how to start a cloud session, how it reports from the cloud, and how a local worktree is removed. Facts about cloud sessions were checked against Claude Code 2.1.333 on 2026-11-30 and 2026-12-01.

## Placement

Build work (code changes in a GitHub repository, including a j-build run) runs in a Claude cloud session. It runs locally only when it needs the machine: computer use, the host's preview, desktop apps, local files (including a user-only owner skill installed only here) or local secrets. The brief names which one; "the cloud is unavailable" is not a reason. Push unpushed commits the work needs instead of keeping it local. When a repository's rules require a local step or receipt (a ship script that must run on the owner's machine), they decide whether that step or the whole build stays local; follow them. A cloud session cannot post a commit status or check run (see [Launch](#launch)), so a step that posts one runs outside the session. Other work (research, decisions, writing) gets a local worktree; leftover worktrees fill local disk, which is why builds go to the cloud. Build work the owner gives to a Codex model runs as a [Codex Cloud task](#codex-cloud-tasks) instead, when the owner's instructions name a Codex Cloud environment for the repository.

**When a launch fails, stop.** Report the command's error to the owner and ask how to proceed; do not place the work locally on your own. Before reporting, check the causes in [Launch](#launch) step 6.

## Launch

The owner sets up, once per machine, a Claude config directory used only for cloud sessions and names it in their personal instructions. One sign-in serves every repository. With no directory named, stop and ask the owner to set one up.

A cloud session draws on the usage limits of the account its directory is signed in to. An owner with several accounts can set up one directory per account and name, in their personal instructions, how to choose among them (a list, a weighting, or a command that prints a directory). Choose a directory for each launch as those instructions say, so parallel launches spread across accounts, and record the account the session runs on with its id and link. Follow-ups to a session use the directory that launched it. When a launch or a running session stops on a usage limit, relaunch the remaining work from another directory rather than waiting for the reset.

**Size the work** before choosing, when the owner's chooser takes a size: S for one file or a fix, M for a feature across a few files, L for a migration or a multi-stage build, from the brief's scope; note whether the work needs a model that only some accounts can run. Pass the size, those needs and a launch id to the chooser, and give the chooser the same launch id when the session's final report arrives, so it can measure what the session used and correct its size estimates. Large work goes to the account with the most room, small work to the smaller accounts; a chooser that finds no account with room for the size is a stop for the owner, with the reset times.

For each directory:

1. **Sign-in.** An interactive `claude auth login` with a claude.ai subscription, in that directory (`CLAUDE_CONFIG_DIR=<dir>`). A long-lived token (`claude setup-token`) or an API key is refused ("Cloud sessions need a claude.ai sign-in", "Unable to get organization UUID"). In the directory's `.claude.json`, set `hasCompletedOnboarding` to true, or the theme picker blocks a scripted run.
2. **Before every launch,** set `projects.<checkout path>.hasTrustDialogAccepted` to true in that `.claude.json` for the checkout you launch from, or the trust dialog blocks the run. From a git worktree, trust the main checkout's path (the directory holding `git rev-parse --git-common-dir`); trusting only the worktree's path still shows the dialog.
3. **Environment for every call.** Unset `ANTHROPIC_API_KEY`, `ANTHROPIC_AUTH_TOKEN` and `ANTHROPIC_BASE_URL` (an agent shell may point them at a proxy, and they override the sign-in) and set `CLAUDE_CONFIG_DIR` to the directory.
4. **Start the session** from a clean checkout of the repository on its pushed base. `--cloud` refuses a non-interactive terminal, so give it one with `script`:

   ```
   env -u ANTHROPIC_API_KEY -u ANTHROPIC_AUTH_TOKEN -u ANTHROPIC_BASE_URL CLAUDE_CONFIG_DIR=<dir> \
     script -q <log> claude --cloud "<brief>" < /dev/null
   ```

   On Linux the form is `script -q -c '<command>' <log>` (not yet tested). The log holds "Created cloud session", the session's claude.ai/code link and `claude --teleport <session-id>`; record the id and link. The session clones the checkout's current branch from GitHub and works on a new `claude/` branch made from it. The clone holds only that branch, so the brief's first instruction is to fetch the base by its full refspec and start the named branch from it (`git fetch origin +refs/heads/<base>:refs/remotes/origin/<base>` and `git switch -c <branch> origin/<base>`); a plain `git fetch origin <base>` leaves `origin/<base>` missing, and tools that diff against the base fail. The brief also says to run any command that can take over a minute detached (`nohup sh -c '<command>; echo $? > <exit file>' > <log> 2>&1 &`) and poll it with commands that return within a minute: a session left on one long foreground command can stop reporting and miss follow-ups. Start one detached command per call and check that its log file exists before polling.
5. **Follow-ups** need no terminal: `claude -p "<message>" --cloud <session-id> --output-format json < /dev/null`, with the same environment, prints `{"ok": true, ...}` and does not wait for a reply. Send one only when the session is idle, after its last report: one sent mid-turn can start a second run on the same branch. While it runs, put new input in the PR it reports in, or wait for its next stop.
6. **When it fails:**
   - The run hangs or exits without a session id: the checkout's path is not trusted (step 2; from a worktree, the main checkout's path).
   - "Branch <name> is not on GitHub": the session started from an older pushed commit or the default branch. Push, or launch from the base.
   - The session's `origin` is not GitHub: the checkout's remote is not a plain github.com URL, or the Claude GitHub App is not installed on the repository, so `--cloud` uploaded a bundle of the local checkout, uncommitted changes included.
   - Only public repositories are reachable: the directory is signed in to a claude.ai account that has not connected GitHub, or not the one that did.
   - A sign-in or organization error: a variable from step 3 is still set, or the organization has cloud sessions turned off.
   - A usage-limit error: that directory's account has reached its limit. Launch from another directory when the owner has named several; otherwise report the reset time to the owner.

The Agent tool's `remote` isolation is a subagent, not a thread, and can fall back to a local worktree; it is not a cloud placement.

A cloud session has the repository, its `.claude/` settings and skills, and what the cloud environment's setup script installs. It lacks the owner's installed skills, personal instructions, vault and local MCP servers unless the environment adds them, and its network is limited to package registries and GitHub by default. Check each skill the brief names against that; for a jstack skill it lacks, the brief says to read `https://raw.githubusercontent.com/JeremyPVTG/jstack/main/skills/<name>/SKILL.md` and the files it links. Its `gh` and `curl` reach GitHub through a proxy, for the session's own repository only, that swaps whatever token is sent (a personal token in `GH_TOKEN` too) for the Claude GitHub App's. Reads may work over GraphQL (`gh pr view` did, contrary to the docs); writes go through REST, so the brief says to open and edit the PR with `gh api`, to mark it ready with `gh api -X POST repos/<owner>/<repo>/pulls/<n>/ccr/ready_for_review`, and to start a workflow with `gh api -X POST repos/<owner>/<repo>/actions/workflows/<file>/dispatches -f ref=<branch>` (`gh pr ready` and `gh workflow run` are refused). The proxy refuses some paths with its own 403 ("Write access to this GitHub API path is not permitted through this proxy.") for any credential: writing commit statuses and check runs, and reading a collaborator's permission, are among them. Before a long run, test once from a session every other GitHub API path the plan or a task prompt depends on, reads included.

## Codex Cloud tasks

Facts checked against Codex CLI 0.172.0 on 2026-12-05. A Codex Cloud task runs in an environment set up in Codex for the repository; it uses the owner's Codex account. The CLI can start and read a task but cannot open its pull request, and an `@codex` mention on GitHub is not a substitute: the documented mentions only review, and non-review mentions could not push to a pull request when this was checked (openai/codex issues 38351 and 20093). The launcher therefore opens the pull request itself.

1. **Start:** `codex cloud exec --env <environment id> "<brief>"`, with the brief's first instruction to start from the base by name. Record the task id it prints.
2. **Watch:** `codex cloud status <task id>` until the task is ready or has failed. A task cannot message the launcher; there is no follow-up from the CLI, so changes after the pull request opens go in a new task whose brief names the pull request.
3. **Open the pull request** from a throwaway shallow clone, never a worktree: `git clone --depth 1 --branch <base>` into a new temporary directory, `codex cloud diff <task id> | git apply --index`, commit with a message that carries no AI credit, push a new branch, open the pull request with `gh pr create`, then delete the directory. When the patch does not apply (the base moved), start a new task from the current base instead of resolving it locally.
4. The rest is as for a cloud session: the launcher watches the pull request, relays stops and the final report, and runs the retro filing steps.

## Reports from the cloud

A cloud session can message the launcher only while Remote Control is connected, so it reports through its PR. Comments it posts appear under the session owner's name, via the Claude GitHub App, and the proxy appends a "Generated by Claude Code" footer to every comment and every description it writes. The `attribution` setting does not remove it, and the session cannot: the proxy adds it back on each edit. When the owner's rules forbid AI credit on what is posted in their name, the session reports in the PR's description (edited with `gh api`), keeping the link and skills already there, leaves the footer alone, and pushes a commit with each report (an empty one if nothing changed) so the launcher's watch sees it. The launcher then removes the footer with its own `gh api` edit after the session's last write, before any merge or auto-merge. A relay the repository provides is the other option. Below, "post" means the channel the brief chose. The brief tells it to:

1. Push its branch and open a draft PR early, with the session's link and the skills it loaded in the body.
2. At each stop that waits on the owner, post what it needs, then push its work, and wait for the answer in its own session. An idle session can still take an answer until its environment expires.
3. Post the final report: the same handoff as [Closing](closing.md#reports), with each retro finding drafted in full (evidence, owning skill, proposed text) instead of filed.

**Commit author.** A cloud session commits as `Claude <noreply@anthropic.com>`. When the owner's rules forbid AI credit, the brief gives the name and email to set with `git config` before the first commit. Before any merge or auto-merge, whoever merges lists the branch's authors and co-authors (`git log --format='%h %an <%ae> %(trailers:key=Co-authored-by)' origin/<base>..<head>`); a merge handed to another thread carries this check in its message. If any is an AI, squash merge with an explicit subject and body, then check on the base that the commit has the owner as author and no AI co-author. A stack's parent with open children cannot be squashed: ask the owner.

The launcher finds the PR by the branch the brief named (`gh pr list --head <branch>`), checks its body for the loaded skills, and watches it (T3 Code: `watch_pull_request`); when the session reports in the description, the launcher re-reads it on each push, since an edit alone may not notify. It relays each stop and the final report to the owner, answers through the session's link or a follow-up ([Launch](#launch) step 5), and runs the retro filing steps (evidence, search, approval) for the drafted findings itself.

When no PR appears (the session stopped before opening one), read its conversation without a terminal: from a fresh clone of the repository in a temporary directory, with the environment from [Launch](#launch) and the clone's path trusted, run `claude -p "Reply with only: ok" --teleport <session-id> --model haiku < /dev/null`. It copies the session's conversation into `<config dir>/projects/<encoded clone path>/<new id>.jsonl`, readable with `jq`. Each read is a paid local turn, so read only when the PR is silent.

## Worktree removal

The launcher removes a finished child's local worktree; the child cannot do it safely, because its own session still runs in that directory. Remove it only when every check holds:

1. The child's final report has arrived. Anything it named as still open (a watched PR, a question, background work) has cleared.
2. The child's thread is settled.
3. Nothing would be lost: `git -C <worktree> status --porcelain --ignored` lists only rebuildable output (dependencies, build and cache folders). Show the owner anything else it lists, such as env files, data or saved evidence, and keep the worktree until they decide.
4. The work is on GitHub. After `git -C <worktree> fetch --prune`, either `git -C <worktree> branch -r --contains HEAD` lists a branch (pushed, or merged into the base), or the branch's merged PR has HEAD as its head commit (`gh pr list --head <branch> --state merged --json headRefOid`), which covers a squash merge whose branch was deleted.
5. A worktree of another repository inside it passes checks 3 and 4 too, and is removed first, from its own repository.

Then, from the owning repository's main checkout, run `git worktree remove <worktree>` without `--force`. When git refuses, stop and report its reason. A later message to a settled child can recreate its worktree, so check again after any late relay.

## Scratch folders

A child can work in a folder that is not a git checkout: a host scratch workspace, often the path a thread records with no branch, or one where `git -C <folder> rev-parse --show-prefix` fails or prints a non-empty prefix (the folder sits inside another checkout). The checks above miss it, and it can hold the only copy of saved data, scripts or notes. When its thread is settled and has sent any final report it owed, and nothing else uses the folder (no unsettled thread records it or a path inside it, and `lsof +D <folder>` lists no process other than that thread's own idle session):

1. List it to the owner with what it holds: entry count, total size, and the larger or newer files by name (`find <folder> | wc -l`, `du -sh <folder>`).
2. On the owner's approval only, archive it where the owner keeps archives (ask when none is named): `tar -czf <archive>.tgz -C <parent> <name>`. An empty folder (one entry, the folder itself) needs no archive: go to step 4.
3. Check the archive: step 2's `tar -czf` exited 0, `find <folder> > /dev/null` exits 0, and `tar -tzf <archive>.tgz | wc -l` equals `find <folder> | wc -l` (both count the folder itself). Otherwise, stop and report the exit codes and both counts.
4. Delete the folder once the counts match (or it is empty), and tell the owner where any archive is.

## Backup sweep

A launcher can end or be settled before its children finish. One weekly scheduled task per machine (T3 Code: `schedule_task`; check the existing scheduled tasks before creating one) covers those: across the host's projects, it lists every worktree whose thread is settled and that passes checks 3 and 4, with each check's result, and every scratch folder a settled thread recorded, with what it holds ([Scratch folders](#scratch-folders) step 1). It asks the owner which to remove, removes only the ones the owner approves, by the steps above, and changes nothing else.
