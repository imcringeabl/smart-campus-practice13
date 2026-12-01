// Integration / UI behaviour checks: real index.html + controller in jsdom.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { JSDOM } from "jsdom";
import { initApp } from "../src/app.js";

const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");

function setup() {
  const dom = new JSDOM(html);
  const w = dom.window;
  const doc = w.document;
  const app = initApp(doc);
  const fire = (el, type) => el.dispatchEvent(new w.Event(type, { bubbles: true, cancelable: true }));
  const ui = {
    doc,
    roomIds: () => [...doc.querySelectorAll("#roomList input[name=room]")].map((i) => i.value),
    setAttendees(v) { const el = doc.getElementById("attendees"); el.value = String(v); fire(el, "input"); },
    toggleEquip(name) { const cb = doc.querySelector(`#equipment input[value="${name}"]`); cb.checked = !cb.checked; fire(cb, "change"); },
    pickRoom(id) { const r = doc.querySelector(`#roomList input[value="${id}"]`); r.checked = true; fire(r, "change"); },
    setTimes(s, e) { doc.getElementById("start").value = s; doc.getElementById("end").value = e; },
    submit() { fire(doc.getElementById("checkForm"), "submit"); },
    result: () => { const r = doc.getElementById("result"); return { status: r.dataset.status, text: r.textContent }; },
    emptyVisible: () => !doc.getElementById("emptyState").hidden,
  };
  return { app, ui };
}

test("UI-1 filtering, empty state and accessible feedback region", () => {
  const { ui } = setup();
  assert.equal(ui.roomIds().length, 5);
  assert.equal(ui.emptyVisible(), false);

  ui.setAttendees(20);
  ui.toggleEquip("computers");
  assert.deepEqual(ui.roomIds(), ["LAB3"]);

  ui.setAttendees(50); // nothing with computers seats 50
  assert.deepEqual(ui.roomIds(), []);
  assert.equal(ui.emptyVisible(), true);
  assert.match(ui.doc.getElementById("emptyState").textContent, /No rooms match/);

  const res = ui.doc.getElementById("result");
  assert.equal(res.getAttribute("role"), "status");
  assert.equal(res.getAttribute("aria-live"), "polite");
});

test("UI-2 room switching refreshes the availability result (F5) and filters drop a stale selection", () => {
  const { ui, app } = setup();
  ui.setTimes("11:00", "12:00");
  ui.pickRoom("R101");
  assert.equal(ui.result().status, "available");
  assert.match(ui.doc.getElementById("bookingList").textContent, /Algorithms lecture/);

  ui.pickRoom("R204"); // same slot, different room -> conflict without re-submitting
  assert.equal(ui.result().status, "conflict");
  assert.match(ui.result().text, /Thesis consultation/);

  ui.pickRoom("HALL");
  assert.equal(ui.result().status, "blocked");

  ui.pickRoom("R204");
  ui.setAttendees(20); // R204 seats 12 -> filtered out
  assert.equal(app.selectedId, null);
  assert.equal(ui.result().status, "info");
  assert.match(ui.result().text, /no longer matches/);
});

test("UI-3 submit path shows validation errors from the shared rules (AC1/AC2/AC6)", () => {
  const { ui } = setup();
  ui.pickRoom("R305");
  ui.setTimes("16:30", "18:31");
  ui.submit();
  assert.equal(ui.result().status, "invalid");
  assert.match(ui.doc.getElementById("result").className, /error/);
  ui.setTimes("17:00", "19:00");
  ui.submit();
  assert.equal(ui.result().status, "available");
});
