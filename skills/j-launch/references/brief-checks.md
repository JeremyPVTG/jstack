# Brief checks

A brief is written from this session, but the thread runs somewhere else: a fresh worktree or a cloud session, on the base, with its own skills, connectors, paths and access. Confirm everything the brief names **from where the thread will run**. That it works in this session proves nothing. The check is done when every named item has passed, been fixed, been moved to the stops, or been dropped from the brief.

## What the thread will use

| The brief names | Confirm before launch | When it fails |
|---|---|---|
| A command, script or CI workflow | It exists on the base after a fetch: `git show origin/<base>:<path>`, or list the workflows directory there. | Name the current replacement, or drop it. |
| A file or directory in the repository | It exists in a fresh checkout of the base (installed or generated paths such as `node_modules` do not), and it holds the code the ticket is about: search the base for the ticket's own function or term. | Name the file that owns the code, or add the setup step (`npm ci`). |
| A path outside the repository (a browser, a toolchain, an installed CLI) | A session of the same kind has listed it. Prefer a stable name the environment provides. | Have the thread find it, and say so. |
| A file only this machine has | The thread does not need to open it. | Read it now, and put its keys and one sanitized sample record in the brief. |
| An external system, or anything the done line needs from another repository or service | The thread's provider instance has the connector, and a cloud session's GitHub access covers the repository, skill files fetched by URL included. | Use an instance that has it, paste the text into the brief, or keep those reads and posts with the launcher. |
| A credential or access path | It exists where the brief says, checked by name only. Record where you confirmed it, and list first any path that needs nothing from the owner. | Drop the path, or replace it with one you confirmed. |
| A model | The host lists it on the named provider instance. A gateway that routes it is not enough. | Say where the host's list is changed and who approves that, or name another model. |
| A skill | It is in the launched thread's catalog, the host can start it (a user-only skill needs a host that runs slash commands), and it can act on this target: its tools are configured, its input exists, and a verify skill supports the environment and reaches the layer the change touches. For a vendored skill, the manifest that lists it gives its collection. | Name what does the job instead: the build file's fallback, a substitute check, or who reviews when the chosen review skill is missing. When you cannot read the catalog, mark each helper "if installed". |
| A way to edit a hosted document or tool | You tried it, or read the tool's own instructions, from the same kind of session. | Name the route that works, not steps from memory. |
| Separate runs of an eval or ablation | Each run has its own clone with no refs from other runs, and the environment blocks `gh`, pushes and globally enabled plugins. Test the block before the first run. | Do not start the runs. |

## What the brief says

| The brief contains | Confirm before launch | When it fails |
|---|---|---|
| A statement about existing code or process ("already", "the module has", "a bot approves") | Read the file on the base. | Correct it, or restate it as an instruction. |
| A decision that depends on what a data store holds | One read-only count taken before launch is in the brief, with its date. In a parallel launch, every brief that depends on it carries the same count. | Say the count is unknown, and have the thread take it before it decides, or ask the owner for it first when it has no access. |
| Work that reads an external API on a schedule or per visitor | The brief tells the thread to count the requests for a cold read and for an hour of use before it builds, and names the limits and anything else known to use the same token. | Say the limit or the token's other users are unknown, and have the thread find out before it chooses a design. |
| A command offered as a check or dry run | Its help or source says it changes nothing. | List it under the stops, with what it changes. |
| A deliverable, or text in a set format (a doc edit, a record header, a link in a PR) | The project's instruction file and repository checks accept it at the time it lands. | Quote the accepted form. For text about future behaviour, name the event it waits for and where it is kept until then. |
| Copy to publish, or public claims | Each sentence agrees with every claims and voice document the instruction file names, and each claim is supported by a source the brief allows. | Fix the copy, or list the gap as a stop. |
| A detail marked private | The ticket, and anything else the thread will link, does not hold it: a tracker integration can copy a ticket's description into a pull request. Whoever opens the pull request reads its comments, bots' included, right after opening it; the brief says so when that is the thread. | Take the detail out of the ticket and pass it only in the brief. On a public tracker the edit history still shows it, so tell the owner. |
| A check in the done line | It can observe what it is meant to prove: it exercises the change, and it runs at the layer the claim is about. When the branch replaces code that runs today, compare the two and list what each lacks. | Name a check that can, or say what stays unproven. |
| Findings from an earlier wave | j-evidence has audited them. | Audit first, and cite the audited statements. |
| Output that another agent or a ticket will use | The brief names the file to write it to. | Name one. |

## What reaches the owner

- **The work may already be done or taken.** Search open threads for the same files and error text. Hand the work to the thread that has it, or tell that thread who is taking over, and name it in the brief. Before a task that brings an old PR up to date, run `git cherry origin/<base> origin/<head>` (all `-` means it has landed) and search the decision records for the PR. A hit goes to the owner as "close it?".
- **A yes-or-no stop is asked first,** such as adding a named dependency, before the thread builds an alternative.
- **Approval of an exact message** names the sender and the sending service as well as the recipient, subject and body.
- **Steps in a web console.** Offer to drive the console in a preview tab, with the owner only signing in and copying secrets, before writing a checklist. After the owner signs in, the thread opens its own tab on the same profile, works there, and leaves the sign-in tab to the owner.
