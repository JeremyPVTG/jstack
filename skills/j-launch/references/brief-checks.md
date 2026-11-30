# Brief checks

A brief is written from this session, but the thread runs from a fresh worktree of the base, with its own skill catalog and no access the brief did not confirm. Check each thing the brief names from the thread's side before launch. The check is done when every named item below has passed, been fixed, been moved to the stops, or been dropped from the brief.

| The brief names | Confirm before launch | When it fails |
|---|---|---|
| A command, script or CI workflow | It exists on the base after a fetch: `git show origin/<base>:<path>`, or list the workflows directory there. | Name the current replacement, or drop it. |
| A file or directory path | It exists in a fresh checkout of the base (`test -e`). Installed or generated paths such as `node_modules` do not. | Add the setup step (`npm ci`) to the brief, or point at a path that exists. |
| A command offered as a check or dry run | Its help or source says it changes nothing. Name what it changes otherwise. | List it under the stops, never beside the read-only checks. |
| A skill | It is in the launched thread's catalog, which can differ from this session's; when you cannot read that catalog, mark each helper "if installed". It can also run on what the thread will have: its tools are configured (an audit skill's browser MCP server), its input exists (a live page to audit), and a verify skill reaches the layer the change touches (a UI fixture cannot prove a service fix). | Give a missing skill the fallback from the project's build file. For one that cannot run, name what does the job instead (j-research for thresholds before a build, a direct baseline run) or the substitute proof, plus when the live check becomes possible (after which merge or deploy) and who signs in. |
| An access path or credential | The credential exists where the brief says, checked by name only. Record where it was confirmed beside each path, and list first any path that needs nothing from the owner. | Drop the path, or replace it with one whose credential you confirmed. |
