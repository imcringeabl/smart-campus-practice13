# Hypothetical background-agent task — Issue #2

**Goal:** add a regression test that a 121-minute request in Room 101 is rejected with the new message.

| Boundary | Rule |
|---|---|
| Workspace | Isolated cloud sandbox, fresh clone, new branch `agent/issue-2-121-test` from `main` |
| Allowed files | read: whole repo · write: `tests/duration-feedback.test.js` only |
| Allowed commands | `npm ci`, `npm test`, `git diff`, `git commit` on the agent branch |
| Runtime | Node 22, max 15 min, no network except the npm registry |
| Data | Fictional `src/data/rooms.js` only; must not edit it |
| Forbidden | secrets/.env, production access, deployment, push to `main`, merging, editing `src/` |

**Must return:** branch name, `git diff`, full `npm test` log (before and after), PR description linking #2.

**Human approval:** reviewer reads the diff, reruns `npm test` locally, checks that only the test file changed
and that the new test fails on old code; then a human approves and merges. The agent never merges.

**Rollback:** if a problem appears after merge → `git revert <merge-commit>` on a new branch, PR, review, merge;
reopen Issue #2. The agent branch is deleted after merge or rejection.
