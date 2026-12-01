// Controller: wires DOM events to the pure modules. Exported for integration tests.
import { ROOMS, CURRENT_TIME, EQUIPMENT } from "./data/rooms.js";
import { checkAvailability, Status } from "./core/availability.js";
import { filterRooms, parseAttendees } from "./core/filter.js";
import { renderResult, renderRoomList, renderEmptyState, renderBookings } from "./ui/render.js";

export function initApp(doc, { rooms = ROOMS, now = CURRENT_TIME, equipment = EQUIPMENT } = {}) {
  const $ = (id) => doc.getElementById(id);
  const el = {
    attendees: $("attendees"),
    equipBox: $("equipment"),
    roomList: $("roomList"),
    roomCount: $("roomCount"),
    empty: $("emptyState"),
    form: $("checkForm"),
    start: $("start"),
    end: $("end"),
    result: $("result"),
    bookings: $("bookingList"),
    selectedName: $("selectedRoomName"),
  };
  let selectedId = null;
  let visible = [];

  $("nowLabel").textContent = now;

  // build equipment checkboxes from data
  el.equipBox.replaceChildren(
    ...equipment.map((item) => {
      const label = doc.createElement("label");
      label.className = "chip";
      const cb = doc.createElement("input");
      cb.type = "checkbox";
      cb.name = "equipment";
      cb.value = item;
      label.append(cb, ` ${item}`);
      return label;
    })
  );

  const selectedRoom = () => rooms.find((r) => r.id === selectedId) ?? null;
  const timesEntered = () => el.start.value && el.end.value;

  function runCheck() {
    renderResult(el.result, checkAvailability(selectedRoom(), { start: el.start.value, end: el.end.value }, now));
  }

  function renderSelection() {
    const room = selectedRoom();
    el.selectedName.textContent = room ? room.name : "—";
    renderBookings(el.bookings, room);
    renderRoomList(el.roomList, visible, selectedId);
  }

  function applyFilters() {
    const attendees = parseAttendees(el.attendees.value);
    const required = [...el.equipBox.querySelectorAll("input:checked")].map((c) => c.value);

    if (Number.isNaN(attendees)) {
      visible = [];
      renderEmptyState(el.empty, true, "Enter a whole number of attendees (1 or more).");
    } else {
      visible = filterRooms(rooms, { attendees, equipment: required });
      renderEmptyState(el.empty, visible.length === 0, "No rooms match your requirements. Try fewer attendees or less equipment.");
    }
    el.roomCount.textContent = `${visible.length} of ${rooms.length} rooms`;

    // F5: if the selected room was filtered out, drop the stale result
    if (selectedId && !visible.some((r) => r.id === selectedId)) {
      selectedId = null;
      renderResult(el.result, { status: "info", message: "Your selected room no longer matches the filters. Please choose another room." });
    }
    renderSelection();
  }

  function selectRoom(id) {
    selectedId = id;
    renderSelection();
    // F5: switching rooms refreshes the result using THIS room's bookings
    if (timesEntered()) runCheck();
    else renderResult(el.result, null);
  }

  el.attendees.addEventListener("input", applyFilters);
  el.equipBox.addEventListener("change", applyFilters);
  el.roomList.addEventListener("change", (e) => {
    if (e.target.name === "room") selectRoom(e.target.value);
  });
  el.form.addEventListener("submit", (e) => {
    e.preventDefault();
    runCheck();
  });

  applyFilters();
  return { applyFilters, selectRoom, runCheck, get selectedId() { return selectedId; }, Status };
}

// Auto-start in the browser (not when imported by tests without a page)
if (typeof document !== "undefined" && document.getElementById("checkForm") && !globalThis.__NO_AUTO_INIT__) {
  initApp(document);
}
