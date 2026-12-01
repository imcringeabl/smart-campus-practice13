# Review of PR #1

PR #1 was reviewed by its author (Kamaliyev Abylaikhan) with the course checklist, **after** a read-only
AI review (see AI-REVIEW-1.md), before the teammate joined the repository. Every point was checked against
the code or a test run. This is an author self-check, not the independent human review required by the task:
the team review (team: Kamaliyev Abylaikhan, Akimbay Ali) is done on GitHub PR #4 (author Akimbay Ali, reviewer Kamaliyev Abylaikhan), see Issue #3.
## Checklist
| Check | Result | Evidence |
|---|---|---|
| Correctness — satisfies Issue #1 | ✔ | DUR-121 exact-message test |
| Tests — old and new pass | ✔ | evidence/05_after_review_tests.txt, 22/22 |
| Security — no secrets, no unsafe input | ✔ | message uses only parsed integers; rendered with `textContent` |
| Maintainability — small diff | ✔ | 1 source file, +11/−1 lines |
| Booking data unchanged | ✔ | REG data test + deep-frozen catalog |

## Comments and responses
| # | Comment | Response | Status |
|---|---|---|---|
| C1 | `toHHMM` formats time in availability.js while time.js is "the only place" for HH:MM. | time.js comment is about *parsing*; moving it widens scope beyond Issue #1. Kept. | Won't fix (justified) |
| C2 | Suggested end time can still conflict: 14:30–16:31 → "no later than 16:30", but 14:30–16:30 overlaps Database lab. | Verified by running the check. Out of scope (must not change booking logic). Noted as follow-up. | Follow-up |
| C3 | No test for a 121-min request that also overlaps a booking — which error wins? | Added test REV-1 (separate commit "Test duration error precedence..."): duration error first, no conflicts returned. | Fixed |
| C4 | Exact-string assertion in DUR-121 is brittle. | Intentional — it locks the wording Issue #1 asks for. Other tests use regex. | Kept |

## Decision
**APPROVE → merge.** All gates in the review decision checklist pass.
