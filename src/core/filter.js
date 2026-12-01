// Room filtering rules (F1, F2). Pure functions.

/** Parse the attendees field. Empty -> 1. Returns NaN for invalid values. */
export function parseAttendees(value) {
  if (value === "" || value === null || value === undefined) return 1;
  const n = Number(value);
  return Number.isInteger(n) && n >= 1 ? n : NaN;
}

/** F1: capacity >= attendees. */
export function hasCapacity(room, attendees) {
  return room.capacity >= attendees;
}

/** F2: room has ALL required equipment items. */
export function hasAllEquipment(room, required) {
  return required.every((item) => room.equipment.includes(item));
}

/**
 * Rooms satisfying the user's requirements. Blocked rooms are still listed
 * (so the user sees why they cannot be used) but can never be reported as available (F3).
 */
export function filterRooms(rooms, { attendees = 1, equipment = [] } = {}) {
  return rooms.filter((r) => hasCapacity(r, attendees) && hasAllEquipment(r, equipment));
}
