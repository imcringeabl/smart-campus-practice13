// New feature tests F1–F5 (unit level).
import { test } from "node:test";
import assert from "node:assert/strict";
import { filterRooms, parseAttendees } from "../src/core/filter.js";
import { checkAvailability, Status } from "../src/core/availability.js";
import { ROOMS, CURRENT_TIME } from "../src/data/rooms.js";

const ids = (rooms) => rooms.map((r) => r.id).sort();
const byId = (id) => ROOMS.find((r) => r.id === id);

test("Catalog: at least four rooms, each with id, name, capacity, equipment, blocked flag and own bookings", () => {
  assert.ok(ROOMS.length >= 4);
  for (const r of ROOMS) {
    assert.equal(typeof r.id, "string");
    assert.equal(typeof r.name, "string");
    assert.equal(typeof r.capacity, "number");
    assert.ok(Array.isArray(r.equipment));
    assert.equal(typeof r.blocked, "boolean");
    assert.ok(Array.isArray(r.bookings));
  }
  assert.equal(new Set(ROOMS.map((r) => r.id)).size, ROOMS.length, "ids are unique");
});

test("F1 capacity boundary: exact capacity included, one more attendee excluded", () => {
  assert.ok(ids(filterRooms(ROOMS, { attendees: 12 })).includes("R204")); // R204 capacity = 12
  assert.ok(!ids(filterRooms(ROOMS, { attendees: 13 })).includes("R204"));
  assert.deepEqual(ids(filterRooms(ROOMS, { attendees: 121 })), []);
});

test("F2 equipment: room must contain ALL selected items (partial match excluded)", () => {
  assert.deepEqual(ids(filterRooms(ROOMS, { equipment: ["projector", "computers"] })), ["LAB3"]);
  // R101 has projector but not video-conf -> excluded
  assert.deepEqual(ids(filterRooms(ROOMS, { equipment: ["projector", "video-conf"] })), ["HALL"]);
  assert.equal(filterRooms(ROOMS, { equipment: [] }).length, ROOMS.length);
});

test("F3 blocked room matching the filters is still never reported as available", () => {
  const matches = filterRooms(ROOMS, { attendees: 100 });
  assert.deepEqual(ids(matches), ["HALL"]);
  assert.equal(checkAvailability(matches[0], { start: "17:00", end: "18:00" }, CURRENT_TIME).status, Status.BLOCKED);
});

test("F4 no matching rooms yields an empty list; invalid attendee input is detected", () => {
  assert.deepEqual(filterRooms(ROOMS, { attendees: 50, equipment: ["computers"] }), []);
  assert.ok(Number.isNaN(parseAttendees("0")));
  assert.ok(Number.isNaN(parseAttendees("2.5")));
  assert.ok(Number.isNaN(parseAttendees("abc")));
  assert.equal(parseAttendees(""), 1);
  assert.equal(parseAttendees("8"), 8);
});

test("F5 availability uses the chosen room's own bookings (same slot, different rooms)", () => {
  const slot = { start: "11:00", end: "12:00" };
  assert.equal(checkAvailability(byId("R101"), slot, CURRENT_TIME).status, Status.AVAILABLE);
  const r204 = checkAvailability(byId("R204"), slot, CURRENT_TIME);
  assert.equal(r204.status, Status.CONFLICT);
  assert.match(r204.message, /Thesis consultation/);
  assert.equal(checkAvailability(null, slot, CURRENT_TIME).status, Status.INVALID); // no room selected
});
