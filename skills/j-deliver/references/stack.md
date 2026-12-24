# Merging a stack

For a series of PRs where each child is based on its parent's branch. Apply the Merge steps to each PR in order, parent first.

1. Use a merge method that keeps the children clean, so never squash a parent that has open children.
2. Retarget each child to the base before merging it.
3. Keep merged branches until the whole stack is in.
4. After each merge, wait for the base branch's own CI before the next one, counting a skipped job, or a failure the owner's go already covers, as not failed.
