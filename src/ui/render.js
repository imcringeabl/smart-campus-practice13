// UI presentation only: turns data/results into DOM. No business rules here.
import { durationMinutes } from "../core/time.js";

const STATUS_CLASS = { available: "ok", conflict: "warn", blocked: "error", invalid: "error", info: "info" };

/** Single place that renders feedback (AC6) – replaces the scattered message code of v1. */
export function renderResult(el, res) {
  if (!res) {
    el.className = "result";
    el.textContent = "";
    el.removeAttribute("data-status");
    return;
  }
  el.className = `result ${STATUS_CLASS[res.status] ?? "info"}`;
  el.dataset.status = res.status;
  el.textContent = res.message;
}

export function renderRoomList(listEl, rooms, selectedId) {
  const doc = listEl.ownerDocument;
  listEl.replaceChildren(
    ...rooms.map((room) => {
      const label = doc.createElement("label");
      label.className = "room" + (room.blocked ? " blocked" : "") + (room.id === selectedId ? " selected" : "");
      label.dataset.roomId = room.id;

      const radio = doc.createElement("input");
      radio.type = "radio";
      radio.name = "room";
      radio.value = room.id;
      radio.checked = room.id === selectedId;

      const body = doc.createElement("span");
      body.className = "room-body";
      const title = doc.createElement("strong");
      title.textContent = room.name;
      const meta = doc.createElement("span");
      meta.className = "muted";
      meta.textContent = `${room.capacity} seats · ${room.equipment.length ? room.equipment.join(", ") : "no equipment"}`;
      body.append(title, meta);

      label.append(radio, body);
      if (room.blocked) {
        const badge = doc.createElement("span");
        badge.className = "badge";
        badge.textContent = "Blocked";
        label.append(badge);
      }
      return label;
    })
  );
}

export function renderEmptyState(el, visible, message) {
  el.hidden = !visible;
  if (message) el.textContent = message;
}

export function renderBookings(listEl, room) {
  const doc = listEl.ownerDocument;
  if (!room) {
    listEl.replaceChildren();
    return;
  }
  if (!room.bookings.length) {
    const li = doc.createElement("li");
    li.className = "muted";
    li.textContent = "No bookings today.";
    listEl.replaceChildren(li);
    return;
  }
  listEl.replaceChildren(
    ...room.bookings.map((b) => {
      const li = doc.createElement("li");
      const time = doc.createElement("strong");
      time.textContent = `${b.start}–${b.end}`;
      const dur = doc.createElement("span");
      dur.className = "muted";
      dur.textContent = ` (${durationMinutes(b.start, b.end)} min)`;
      li.append(time, ` ${b.title}`, dur);
      return li;
    })
  );
}
