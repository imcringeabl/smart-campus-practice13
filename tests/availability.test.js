// Regression tests for the original acceptance criteria AC1–AC5 (unit level).
import { test } from "node:test";
import assert from "node:assert/strict";
import { checkAvailability, validateTimeRange, Status } from "../src/core/availability.js";
import { ROOMS, CURRENT_TIME } from "../src/data/rooms.js";

const NOW = CURRENT_TIME; // 09:30
const r101 = ROOMS.find((r) => r.id === "R101"); // bookings 10:00–11:00, 12:30–13:30, 15:00–16:30
const hall = ROOMS.find((r) => r.id === "HALL"); // blocked

test("AC1 valid time: missing, malformed, reversed, past and out-of-hours input is rejected", () => {
  assert.equal(validateTimeRange("", "10:00", NOW).status, Status.INVALID);
  assert.equal(validateTimeRange("9:5", "10:00", NOW).status, Status.INVALID);
  assert.match(validateTimeRange("11:00", "10:30", NOW).message, /End time must be after/);
  assert.match(validateTimeRange("11:00", "11:00", NOW).message, /End time must be after/);
  assert.match(validateTimeRange("09:00", "09:20", NOW).message, /past/);
  assert.match(validateTimeRange("19:30", "20:30", NOW).message, /08:00 and 20:00/);
  assert.equal(validateTimeRange("09:30", "10:00", NOW), null); // starting exactly "now" is allowed
});

test("AC2 boundary: exactly 120 minutes accepted, 121 minutes rejected", () => {
  assert.equal(checkAvailability(r101, { start: "16:30", end: "18:30" }, NOW).status, Status.AVAILABLE);
  const r = checkAvailability(r101, { start: "16:30", end: "18:31" }, NOW);
  assert.equal(r.status, Status.INVALID);
  assert.match(r.message, /Maximum booking length is 120/);
});

test("AC3 blocked room is never available, even for a free slot", () => {
  const r = checkAvailability(hall, { start: "17:00", end: "18:00" }, NOW);
  assert.equal(r.status, Status.BLOCKED);
});

test("AC4 overlap boundary: touching intervals allowed, overlapping intervals rejected", () => {
  // touches 10:00–11:00 at the end and 12:30–13:30 at the start
  assert.equal(checkAvailability(r101, { start: "11:00", end: "12:30" }, NOW).status, Status.AVAILABLE);
  // one minute of overlap on each side
  assert.equal(checkAvailability(r101, { start: "10:59", end: "11:30" }, NOW).status, Status.CONFLICT);
  assert.equal(checkAvailability(r101, { start: "12:00", end: "12:31" }, NOW).status, Status.CONFLICT);
  // request fully containing a booking
  const c = checkAvailability(r101, { start: "14:45", end: "16:40" }, NOW);
  assert.equal(c.status, Status.CONFLICT);
  assert.match(c.message, /Database lab/);
});

test("AC5 booking data is immutable and is not reordered by a check", () => {
  const unsorted = Object.freeze({
    id: "T1", name: "Test room", capacity: 5, equipment: [], blocked: false,
    bookings: Object.freeze([
      Object.freeze({ start: "11:30", end: "12:00", title: "B" }),
      Object.freeze({ start: "10:00", end: "11:00", title: "A" }),
    ]),
  });
  const before = JSON.stringify(unsorted);
  const r = checkAvailability(unsorted, { start: "10:30", end: "12:00" }, NOW);
  assert.equal(r.status, Status.CONFLICT);
  assert.match(r.message, /"A"/); // earliest conflict reported
  assert.equal(JSON.stringify(unsorted), before);
  // catalog itself is deep-frozen
  assert.ok(Object.isFrozen(ROOMS) && Object.isFrozen(r101.bookings) && Object.isFrozen(r101.bookings[0]));
  assert.throws(() => { "use strict"; r101.bookings.push({}); }, TypeError);
});
