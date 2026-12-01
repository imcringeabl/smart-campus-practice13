# Issue #2 — Add regression test for a 121-minute request

| Field | Value |
|---|---|
| Status | Closed by PR #1 (merge) |
| Owner | Kamaliyev Abylaikhan |
| Labels | `test`, `regression` |
| Related | #1 |

## Problem
The current AC2 test only checks the old wording; there is no test for 0 minutes or for the content of the new message.

## Acceptance criteria
- Tests for 0 min (rejected: end must be after start), 120 min (available), 121 min (rejected with new message).
- Retest overlap, blocked room and adjacent (touching) intervals.
- Test that booking data is unchanged after the checks.
- `npm test` passes.
