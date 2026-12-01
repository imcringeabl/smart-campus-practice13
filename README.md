# Smart Campus Room Availability Checker — Practice #13

Kamaliyev Abylaikhan (24B031831) · Software Engineering · KBTU

Final Smart Campus checker (imported from Assignment #04) used to practise the team workflow:
issue → branch → commit → pull request → review → tests → merge. All data is fictional.

## Setup
Requires Node.js 18+.
```bash
npm install        # jsdom (dev dependency, tests only)
```

## Run
```bash
npm start                          # or: python3 -m http.server 8000
```
Open http://localhost:8000 (ES modules do not load from file://).

## Test
```bash
npm test
```
Rules: fixed current time 09:30, bookings 08:00–20:00, duration > 0 and ≤ 120 minutes,
touching intervals are not an overlap, blocked rooms are never available.

## Workflow records
`docs/issues/` — issues, `docs/pr/` — pull request, review and AI review logs.
