// Issue #3 – the latest end time suggested for a >120-minute request must not point into a booking.
import { test } from "node:test";
import assert from "node:assert/strict";
import { checkAvailability, Status } from "../src/core/availability.js";
import { toMinutes, MAX_DURATION_MIN, CLOSE_MIN } from "../src/core/time.js";
import { ROOMS, CURRENT_TIME } from "../src/data/rooms.js";

const NOW = CURRENT_TIME; // 09:30
const r101 = ROOMS.find((r) => r.id === "R101"); // 10:00–11:00, 12:30–13:30, 15:00–16:30
const check = (room, start, end) => checkAvailability(room, { start, end }, NOW);
const hhmm = (min) => `${String(Math.floor(min / 60)).padStart(2, "0")}:${String(min % 60).padStart(2, "0")}`;

test("ISS3-1: next booking inside the window -> suggest its start (14:30–16:31, Database lab 15:00)", () => {
  const r = check(r101, "14:30", "16:31");
  assert.equal(r.status, Status.INVALID);
  assert.equal(
    r.message,
    'Booking is too long: 121 minutes requested, maximum is 120 minutes. Choose an end time no later than 15:00 ("Database lab" starts then).'
  );
  assert.equal(check(r101, "14:30", "15:00").status, Status.AVAILABLE); // the advice works
});

test("ISS3-2: same rule for another booking (11:00–13:01, Club meeting 12:30)", () => {
  const r = check(r101, "11:00", "13:01");
  assert.match(r.message, /no later than 12:30 \("Club meeting" starts then\)\.$/);
  assert.equal(check(r101, "11:00", "12:30").status, Status.AVAILABLE);
});

test("ISS3-3: start time itself is booked -> no end time is suggested", () => {
  const r = check(r101, "10:30", "12:31");
  assert.equal(r.status, Status.INVALID);
  assert.equal(
    r.message,
    'Booking is too long: 121 minutes requested, maximum is 120 minutes. 10:30 is already booked ("Algorithms lecture" 10:00–11:00). Choose another start time.'
  );
  assert.doesNotMatch(r.message, /no later than/);
});

test("ISS3-4: nothing in the way -> Issue #1 message is unchanged", () => {
  assert.equal(
    check(r101, "16:30", "18:31").message,
    "Booking is too long: 121 minutes requested, maximum is 120 minutes. Choose an end time no later than 18:30."
  );
});

test("ISS3-5: a booking that ends exactly at the start is not in the way (13:30–15:31, Club meeting ends 13:30)", () => {
  // touching is not an overlap: Club meeting 12:30–13:30 is ignored, the next one (Database lab 15:00) is used
  const r = check(r101, "13:30", "15:31");
  assert.match(r.message, /no later than 15:00 \("Database lab" starts then\)\./);
  assert.equal(check(r101, "13:30", "15:00").status, Status.AVAILABLE);
});

test("ISS3-6: following the suggested end time is always available (all free rooms, every 5-minute start)", () => {
  let checked = 0;
  for (const room of ROOMS.filter((r) => !r.blocked)) {
    for (let s = toMinutes(NOW); s + MAX_DURATION_MIN + 1 <= CLOSE_MIN; s += 5) {
      const start = hhmm(s);
      const r = check(room, start, hhmm(s + MAX_DURATION_MIN + 1));
      assert.equal(r.status, Status.INVALID, `${room.id} ${start}`);
      assert.equal(r.conflicts, undefined, `${room.id} ${start}`); // duration error still wins (REV-1)
      const m = /no later than (\d\d:\d\d)/.exec(r.message);
      if (!m) {
        assert.match(r.message, /already booked/, `${room.id} ${start}: ${r.message}`);
        continue;
      }
      const follow = check(room, start, m[1]);
      assert.equal(follow.status, Status.AVAILABLE, `${room.id} ${start}-${m[1]}: ${follow.message}`);
      checked++;
    }
  }
  assert.ok(checked > 100, `only ${checked} suggestions checked`);
});

test("ISS3-7: blocked room keeps the Issue #1 message (out of scope)", () => {
  const hall = ROOMS.find((r) => r.id === "HALL");
  assert.match(check(hall, "16:30", "18:31").message, /no later than 18:30\.$/);
});

test("ISS3-8: other validation errors are not rewritten, even when the window is also > 120 min", () => {
  assert.match(check(r101, "07:00", "10:00").message, /only possible between 08:00 and 20:00/); // outside hours
  assert.match(check(r101, "09:00", "12:00").message, /cannot be in the past/); // before "now" 09:30
  assert.match(check(r101, "9:5", "12:00").message, /HH:MM format/); // malformed
});

test("ISS3-9: booking data is unchanged after all Issue #3 checks", () => {
  const before = JSON.stringify(ROOMS);
  for (const room of ROOMS) for (const [s, e] of [["14:30", "16:31"], ["10:30", "12:31"], ["11:00", "13:01"]]) check(room, s, e);
  assert.equal(JSON.stringify(ROOMS), before);
});
