# Issue #3 — Suggested end time in the >120-minute message can point to a booked slot

| Field | Value |
|---|---|
| Status | In review (PR from `fix/suggested-end-time`) |
| Owner | Akimbay Ali (`purpeetc`) — author · Reviewer: Kamaliyev Abylaikhan (`imcringeabl`) |
| Labels | `bug` |
| Related | #1, #2; follow-up to review comment **C2** in `docs/pr/REVIEW-1.md` |
| GitHub | https://github.com/imcringeabl/smart-campus-practice13/issues/3 |

## Current behaviour
For a request longer than 120 minutes the message suggests `Choose an end time no later than <start + 120>`.
That time ignores the room's bookings, so following the advice gives a conflict.

Room R101, current time 09:30 (bookings 10:00–11:00, 12:30–13:30, 15:00–16:30) — `evidence/07_issue3_before.txt`:

| Request | Suggested end | Following the advice gives |
|---|---|---|
| 14:30–16:31 | 16:30 | `Not available: overlaps with "Database lab" (15:00–16:30).` |
| 11:00–13:01 | 13:00 | `Not available: overlaps with "Club meeting" (12:30–13:30).` |
| 10:30–12:31 | 12:30 | `Not available: overlaps with "Algorithms lecture" (10:00–11:00).` (start itself booked) |

## Expected behaviour
- A booking starts inside the 120-minute window → suggest that booking's start:
  `… Choose an end time no later than 15:00 ("Database lab" starts then).`
- The start time itself is booked → no end time is suggested:
  `… 10:30 is already booked ("Algorithms lecture" 10:00–11:00). Choose another start time.`
- Nothing in the way → message exactly as in Issue #1.

## Acceptance criteria
- [x] For every free room and every start where an end time is suggested, `start`–`suggested end` is `available`.
- [x] The three cases above give the expected messages.
- [x] Status stays `invalid`, no `conflicts` field; duration error still wins over overlap (REV-1).
- [x] AC1–AC5 unchanged: booking decisions, limits (08:00–20:00, ≤ 120 min) and fictional data not changed.
- [x] Existing tests pass; new tests fail on the current code.

## Out of scope
Blocked rooms (the next check already says "blocked"), UI layout.
