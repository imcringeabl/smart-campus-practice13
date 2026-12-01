# PR #1 — Improve >120-minute validation feedback + regression tests

**Branch:** `fix/duration-feedback` → `main` · **Closes:** #1, #2 · **Author:** Kamaliyev Abylaikhan

## Problem
For a 121-minute request the app only said `Maximum booking length is 120 minutes.` — it did not show
the requested length or how to fix the input (AC6). There was no regression test for 0/120/121 minutes.

## Changes
| File | Change |
|---|---|
| `src/core/availability.js` | new message for duration > 120; small `toHHMM` formatter |
| `tests/availability.test.js` | AC2 assertion updated to the new wording |
| `tests/duration-feedback.test.js` | 8 new tests: 0/120/121 min, latest end, overlap, blocked, adjacent, data unchanged, UI, precedence |
| `evidence/*.txt` | test command outputs |

Booking logic, limits (08:00–20:00, ≤120 min) and fictional booking data are **not** changed.

## Before / after
- Before: `Maximum booking length is 120 minutes.`
- After: `Booking is too long: 121 minutes requested, maximum is 120 minutes. Choose an end time no later than 18:30.`

## Test evidence (`npm test`)
| Run | Result |
|---|---|
| Baseline on `main` | 14/14 pass |
| New tests against old code | 4 pass / **3 fail** (proves the tests catch the issue) |
| Branch after fix | 21/21 pass |
| Branch after review update | 22/22 pass |

## Risks
- Any text matching the old wording breaks (only the AC2 test did; updated).
- Suggested end time is a duration limit only; it can still overlap a booking (review C2, follow-up).
