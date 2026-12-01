# Issue #1 — Improve feedback for invalid duration > 120 minutes

| Field | Value |
|---|---|
| Status | Closed by PR #1 (merge) |
| Owner | Kamaliyev Abylaikhan |
| Labels | `bug`, `ux`, `validation`, `AC6` |
| Related | #2 |

## Current behaviour
Request R101, 16:30–18:31 (121 min) → `Maximum booking length is 120 minutes.`
The message does not say how long the request was or how to fix it.

## Expected behaviour
`Booking is too long: 121 minutes requested, maximum is 120 minutes. Choose an end time no later than 18:30.`

## Acceptance criteria
- AC2 unchanged: 120 min accepted, 121 min rejected (status `invalid`).
- Message states requested duration, the 120-minute limit and the latest valid end time.
- Booking decisions (available / conflict / blocked) and fictional booking data unchanged.
- Only `src/core/availability.js` (message) and tests may change.
