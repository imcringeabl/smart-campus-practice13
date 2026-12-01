# PR — Suggest a free end time for >120-minute requests (Issue #3)

**Branch:** `fix/suggested-end-time` → `main` · **Closes:** #3 · **Author:** Akimbay Ali (`purpeetc`)
**Reviewer:** Kamaliyev Abylaikhan (`imcringeabl`) — the author does not approve or merge this PR.

## Problem
Review comment C2 on PR #1: the hint `Choose an end time no later than <start + 120>` ignores bookings.
R101 14:30–16:31 → "no later than 16:30", but 14:30–16:30 overlaps "Database lab" (15:00–16:30).
The same happens for 11:00–13:01 (Club meeting) and 10:30–12:31 (the start itself is booked).

## Changes
| File | Change |
|---|---|
| `src/core/availability.js` | `tooLong()` builds the Issue #1 message; new `adviseFreeEnd()` in `checkAvailability` replaces only the hint when a booking is in the 120-min window. +28 / −7 |
| `tests/suggested-end.test.js` | 9 new tests (ISS3-1…9), incl. an exhaustive check: every suggested end time is really available |
| `tests/duration-feedback.test.js` | one example in DUR-121 moved from 10:00–12:30 to 16:45–19:15 (see Risks) |
| `docs/issues/ISSUE-3.md`, `docs/issues/BOARD.md` | Issue #3 record and board row |
| `evidence/07…09_*.txt` | test logs before / new tests on old code / after |

Not changed: statuses, rule order (duration error still before overlap), limits 08:00–20:00 and ≤ 120 min,
booking data, `validateTimeRange` output, UI.

## Before / after (R101, now 09:30)
| Request | Before | After |
|---|---|---|
| 14:30–16:31 | `… no later than 16:30.` → conflict | `… no later than 15:00 ("Database lab" starts then).` → 14:30–15:00 available |
| 11:00–13:01 | `… no later than 13:00.` → conflict | `… no later than 12:30 ("Club meeting" starts then).` → available |
| 10:30–12:31 | `… no later than 12:30.` → conflict | `… 10:30 is already booked ("Algorithms lecture" 10:00–11:00). Choose another start time.` |
| 16:30–18:31 | `… no later than 18:30.` | unchanged |

## Test evidence (`npm test`)
| Run | Result | Log |
|---|---|---|
| `main` (4b796ce) before | 22 / 22 pass | `evidence/07_issue3_before.txt` |
| New tests on old code | 26 pass / **5 fail** (ISS3-1, 2, 3, 5, 6) | `evidence/08_issue3_new_tests_on_old_code.txt` |
| Branch after fix | 31 / 31 pass | `evidence/09_issue3_after_fix.txt` |

## Risks / questions for the reviewer
1. **Existing test changed:** DUR-121 asserted `10:00–12:30 → "no later than 12:00"`. 10:00 is booked
   ("Algorithms lecture"), so that assertion encoded the Issue #3 bug. I moved the example to a free slot with the
   same intent (150 min → `start + 120`); the old case is now covered by ISS3-3. Please confirm this is acceptable.
2. Results with the ">120" error now carry `reason: "too_long"` (used to recognise that case). No test compares
   whole result objects.
3. Blocked rooms keep the Issue #1 hint (out of scope, ISS3-7); the next check reports "blocked".
