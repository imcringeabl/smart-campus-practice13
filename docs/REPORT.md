# Practice #13 — Team workflow: Git, issue tracking and code review

**Project:** Smart Campus Room Availability Checker (fictional data only)
**Repository:** https://github.com/imcringeabl/smart-campus-practice13 (public)
**Class:** Tuesday 16:00–19:00 · **Live demo:** https://imcringeabl.github.io/smart-campus-practice13/ · **Run locally:** static app, open `index.html` via a local server (see README)

## Team
| ID | Name | GitHub | Role | Contribution |
|---|---|---|---|---|
| 24B031831 | Kamaliyev Abylaikhan | `imcringeabl` | Author of PR #1, reviewer of PR #4 | Baseline, Issues #1–#2, fix + tests (PR #1), AI review of PR #1, agent task plan, review and merge of PR #4 |
| 24B031614 | Akimbay Ali | `purpeetc` | Author of PR #4, reviewer of PR #5 | Issue #3 (review follow-up C2), fix + 9 tests (PR #4), replies to review, review of PR #5, this report |

Roles were rotated: each student authored one change and independently reviewed the other's.

## AI tools
| Tool | Model | Used for |
|---|---|---|
| Claude (claude.ai / Claude Code) | Claude Opus 5.5 (`claude-opus-5-5`) | Read-only AI review of PR #1 (`docs/pr/AI-REVIEW-1.md`), drafting code, tests, PR texts and review comments |

AI output was never accepted unchecked: every AI finding was classified confirmed / unverified / unsupported,
every change was verified with `npm test`, and approvals and merges were done by a human from their own account.
Review comments on PR #4 were drafted with Claude and checked by the reviewer before approving.

## 1. Repository and baseline (Task #01)
- `README.md` (setup / run / test), `.gitignore` (node_modules, logs, `.env*`, keys).
- **Baseline commit:** `a342e1f` — "Baseline: import final Smart Campus checker (14 passing tests)".
- **Final commit on `main`:** `45e79ec` — merge of PR #6 (final report); code state after PR #4: `dc6522a`, 31/31 tests pass.

## 2. Issues (Task #02)
| # | Title | Owner | Labels | Status |
|---|---|---|---|---|
| [#1](https://github.com/imcringeabl/smart-campus-practice13/issues/1) | Improve feedback for invalid duration > 120 | imcringeabl | bug, enhancement | Closed by PR #1 |
| [#2](https://github.com/imcringeabl/smart-campus-practice13/issues/2) | Add regression test for a 121-minute request | imcringeabl | test | Closed by PR #1 |
| [#3](https://github.com/imcringeabl/smart-campus-practice13/issues/3) | Suggested end time can point to a booked slot (review C2) | purpeetc | bug | Closed by PR #4 |

Acceptance criteria: `docs/issues/ISSUE-1.md`, `ISSUE-2.md`, `ISSUE-3.md`; board: `docs/issues/BOARD.md`.

## 3. Branches, commits and pull requests (Tasks #03, #05)
| PR | Branch | Commits | Author | Reviewer | Result |
|---|---|---|---|---|---|
| PR #1 | `fix/duration-feedback` | `624ddfa` fix (#1) · `95f301e` tests (#2) · `8d9e988` review fix C3 · `5d56fe3` docs | imcringeabl | author self-check + AI review (merged locally before the team repo existed, see `REVIEW-1.md`) | merged `d2e8b89` |
| [PR #4](https://github.com/imcringeabl/smart-campus-practice13/pull/4) | `fix/suggested-end-time` | `acd8d7a` tests (#3) · `dc14a3a` fix (#3) · `4205b3d` PR doc | purpeetc | imcringeabl — **Approved** | merged `dc6522a` |
| [PR #5](https://github.com/imcringeabl/smart-campus-practice13/pull/5) | `docs/board-issue3` | `ec0f8bf` board + review note | imcringeabl | purpeetc — **Approved** | merged `fe9b2aa` |
| [PR #6](https://github.com/imcringeabl/smart-campus-practice13/pull/6) | `docs/final-report` | `5b2e5b7` report · `e3a5928` reviewer edits | purpeetc | imcringeabl | merged `45e79ec` |

All code changes went through a branch and a PR. One docs-only commit (`3e064c3`, REVIEW-1 note) was pushed
directly to `main`; later docs changes use PRs (#5, and the PR that adds this report).

Messages:
- Before #1: `Maximum booking length is 120 minutes.`
- After #1: `Booking is too long: 121 minutes requested, maximum is 120 minutes. Choose an end time no later than 18:30.`
- After #3 (R101 14:30–16:31): `… Choose an end time no later than 15:00 ("Database lab" starts then).`

## 4. Test table (Task #04)
Command: `npm test` (Node test runner + jsdom). Fixed now = 09:30; R101 bookings 10:00–11:00, 12:30–13:30, 15:00–16:30.

| ID | Case | Input | Expected | Observed | Result |
|---|---|---|---|---|---|
| DUR-0 | 0 minutes | R101 17:00–17:00 | invalid, "End time must be after start time" | as expected | Pass |
| DUR-120 | exactly 120 min | R101 16:30–18:30 | available | available | Pass |
| DUR-121 | 121 min | R101 16:30–18:31 | invalid, "121 minutes requested … no later than 18:30." | as expected | Pass |
| REG | overlap | R101 10:30–11:30 | conflict | conflict | Pass |
| REG | blocked room | HALL 17:00–18:00 | blocked | blocked | Pass |
| REG | adjacent intervals | R101 11:00–12:30 | available (touching allowed) | available | Pass |
| REG | data unchanged | all rooms, many checks | `ROOMS` identical | identical | Pass |
| REV-1 | 121 min + overlap | R101 14:30–16:31 | invalid (duration first), no conflicts | as expected | Pass |
| UI | message in result region | jsdom, 16:30–18:31 | text shows "121 minutes requested" | as expected | Pass |
| ISS3-1 | booking inside window | R101 14:30–16:31 | "no later than 15:00 (Database lab …)"; 14:30–15:00 available | as expected | Pass |
| ISS3-3 | start itself booked | R101 10:30–12:31 | "10:30 is already booked …", no end suggested | as expected | Pass |
| ISS3-6 | advice always works | all free rooms, every 5-min start | following the suggested end → available | as expected (>100 cases) | Pass |
| ISS3-8 | other errors kept | 07:00–10:00, 09:00–12:00, "9:5" | hours / past / format message | as expected | Pass |

| Run | Tests | Log |
|---|---|---|
| Baseline `main` | 14 / 14 pass | `evidence/01_baseline_tests.txt` |
| PR #1 new tests on old code | 4 pass / **3 fail** | `evidence/03_new_tests_on_old_code.txt` |
| PR #1 after review | 22 / 22 pass | `evidence/05_after_review_tests.txt` |
| `main` after PR #1 merge | 22 / 22 pass | `evidence/06_main_after_merge.txt` |
| PR #4 new tests on old code | 26 pass / **5 fail** | `evidence/08_issue3_new_tests_on_old_code.txt` |
| PR #4 after fix | 31 / 31 pass | `evidence/09_issue3_after_fix.txt` |
| `main` after PR #4 merge | 31 / 31 pass | `npm test` on `dc6522a` |

## 5. Human code review (Task #06)
PR #4 — reviewer imcringeabl, 3 line comments + decision:

| # | Reviewer comment | Author response | Outcome |
|---|---|---|---|
| 1 | `tests/duration-feedback.test.js:39` — agrees the old 10:00–12:30 assertion encoded the Issue #3 bug | Confirmed; old case covered by ISS3-3 | Resolved |
| 2 | `availability.js:21` — new `reason: "too_long"` field; document it? | Internal field, only `checkAvailability` reads it; README kept out of scope | Follow-up |
| 3 | `availability.js:53` — suggest the nearest free start when the start is booked | Agreed, out of scope for #3 | Follow-up (new issue) |

**Decision:** Approved — "31/31 pass; the new ISS3 tests fail on main, so they really catch the bug". Merged by imcringeabl.

## 6. AI review (Task #07)
`docs/pr/AI-REVIEW-1.md`: security, performance and test roles on PR #1 — 7 findings: 4 confirmed, 1 unverified,
2 unsupported (rejected). Finding A6 (suggested end can overlap a booking) became review comment C2 → Issue #3 → PR #4.

## 7. Background-agent safeguards (Task #08)
`docs/pr/AGENT-TASK-ISSUE-2.md`: hypothetical agent task for Issue #2 — allowed files and commands, sandbox,
no secrets / production / deploy / direct merge to `main`, required branch + diff + test logs + PR, human approval and rollback.

## 8. Merge gate (Task #09)
| Gate | PR #4 |
|---|---|
| Issue clear and linked | ✅ Closes #3 |
| Focused diff, no secrets / unrelated changes | ✅ 1 source file (+28/−7), tests, docs, evidence |
| Required tests pass, evidence visible | ✅ 31/31, logs in `evidence/` |
| Reviewer questions answered | ✅ 3/3 replied |
| Human approval before merge | ✅ imcringeabl approved, then merged |

## 9. Reflection
Working through issues and pull requests kept every change small and traceable: each commit names its issue,
and the history shows who changed what and why. The review step paid off twice. The AI review of PR #1 found
that the new "no later than …" hint could point into a booking; instead of widening PR #1, it was recorded as
comment C2 and fixed separately in Issue #3 / PR #4. While fixing it we found that an existing test asserted
exactly that wrong behaviour (10:00–12:30 → "12:00" while 10:00 is booked) — without a second person reading
the diff this would have stayed "green but wrong". Running new tests against the old code (3 and 5 failures)
proved the tests really catch the bugs. The AI review also produced claims that were simply wrong (A2, A4),
which is why every AI finding was checked by hand and only a human could approve and merge.
