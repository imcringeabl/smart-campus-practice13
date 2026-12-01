// Issue #2 – regression tests for the 121-minute validation feedback (Practice #13).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { JSDOM } from "jsdom";
import { checkAvailability, Status } from "../src/core/availability.js";
import { ROOMS, CURRENT_TIME } from "../src/data/rooms.js";
import { initApp } from "../src/app.js";

const NOW = CURRENT_TIME; // 09:30
const r101 = ROOMS.find((r) => r.id === "R101"); // 10:00–11:00, 12:30–13:30, 15:00–16:30
const hall = ROOMS.find((r) => r.id === "HALL"); // blocked
const check = (room, start, end) => checkAvailability(room, { start, end }, NOW);

test("DUR-0: 0 minutes is rejected (end must be after start)", () => {
  const r = check(r101, "17:00", "17:00");
  assert.equal(r.status, Status.INVALID);
  assert.match(r.message, /End time must be after start time/);
});

test("DUR-120: exactly 120 minutes is still available", () => {
  const r = check(r101, "16:30", "18:30");
  assert.equal(r.status, Status.AVAILABLE);
});

test("DUR-121: 121 minutes is rejected with the improved message", () => {
  const r = check(r101, "16:30", "18:31");
  assert.equal(r.status, Status.INVALID);
  assert.equal(
    r.message,
    "Booking is too long: 121 minutes requested, maximum is 120 minutes. Choose an end time no later than 18:30."
  );
});

test("DUR-121 latest end time is computed from the start (other start times)", () => {
  assert.match(check(r101, "17:00", "19:01").message, /121 minutes requested.*no later than 19:00\./);
  // Issue #3: was 10:00–12:30 -> "no later than 12:00", but 10:00 is booked (Algorithms lecture),
  // so that case now says "already booked" (tests/suggested-end.test.js). Same check on a free slot:
  assert.match(check(r101, "16:45", "19:15").message, /150 minutes requested.*no later than 18:45\./);
});

test("REG: overlap, blocked room and adjacent intervals behave as before", () => {
  assert.equal(check(r101, "10:30", "11:30").status, Status.CONFLICT); // overlap
  assert.equal(check(hall, "17:00", "18:00").status, Status.BLOCKED); // blocked room
  assert.equal(check(r101, "11:00", "12:30").status, Status.AVAILABLE); // touches both neighbours
  // validation runs before the blocked check: a 121-min request on a blocked room is still INVALID
  assert.equal(check(hall, "16:30", "18:31").status, Status.INVALID);
});

test("REG: existing bookings are unchanged after all checks", () => {
  const before = JSON.stringify(ROOMS);
  for (const [s, e] of [["17:00", "17:00"], ["16:30", "18:30"], ["16:30", "18:31"], ["10:30", "11:30"], ["11:00", "12:30"]]) {
    for (const room of ROOMS) checkAvailability(room, { start: s, end: e }, NOW);
  }
  assert.equal(JSON.stringify(ROOMS), before);
});

test("UI: the improved 121-minute message is shown in the result region", () => {
  const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
  const dom = new JSDOM(html);
  const doc = dom.window.document;
  initApp(doc);
  const room = doc.querySelector('#roomList input[value="R101"]');
  room.checked = true;
  room.dispatchEvent(new dom.window.Event("change", { bubbles: true }));
  doc.getElementById("start").value = "16:30";
  doc.getElementById("end").value = "18:31";
  doc.getElementById("checkForm").dispatchEvent(new dom.window.Event("submit", { bubbles: true, cancelable: true }));
  const res = doc.getElementById("result");
  assert.equal(res.dataset.status, "invalid");
  assert.match(res.textContent, /121 minutes requested, maximum is 120 minutes/);
});

test("REV-1: a 121-minute request that also overlaps a booking reports the duration error first", () => {
  // added after review comment C3: validation (AC2) runs before the overlap rule (AC3)
  const r = check(r101, "14:30", "16:31"); // overlaps "Database lab" 15:00–16:30
  assert.equal(r.status, Status.INVALID);
  assert.match(r.message, /121 minutes requested/);
  assert.equal(r.conflicts, undefined);
});
