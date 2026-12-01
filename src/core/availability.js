// Booking / availability rules (AC1–AC5). Pure functions: no DOM, no mutation.
import { toMinutes, intervalsOverlap, OPEN_MIN, CLOSE_MIN, MAX_DURATION_MIN } from "./time.js";

export const Status = Object.freeze({
  AVAILABLE: "available",
  CONFLICT: "conflict",
  BLOCKED: "blocked",
  INVALID: "invalid",
});

const result = (status, message, extra = {}) => ({ status, message, ...extra });

/** minutes since midnight -> "HH:MM" (used only to build feedback text). */
const toHHMM = (min) => `${String(Math.floor(min / 60)).padStart(2, "0")}:${String(min % 60).padStart(2, "0")}`;

/** AC1 + AC2: validate a requested time window against the fixed current time. */
export function validateTimeRange(start, end, now) {
  if (!start || !end) return result(Status.INVALID, "Please enter both start and end time.");
  const s = toMinutes(start);
  const e = toMinutes(end);
  const n = toMinutes(now);
  if (Number.isNaN(s) || Number.isNaN(e)) return result(Status.INVALID, "Times must use the HH:MM format.");
  if (s < OPEN_MIN || e > CLOSE_MIN) return result(Status.INVALID, "Bookings are only possible between 08:00 and 20:00.");
  if (e <= s) return result(Status.INVALID, "End time must be after start time.");
  if (s < n) return result(Status.INVALID, `Start time cannot be in the past (current time ${now}).`);
  if (e - s > MAX_DURATION_MIN) {
    // Issue #1: say what was requested, what the limit is and how to fix it (AC6).
    return result(
      Status.INVALID,
      `Booking is too long: ${e - s} minutes requested, maximum is ${MAX_DURATION_MIN} minutes. ` +
        `Choose an end time no later than ${toHHMM(s + MAX_DURATION_MIN)}.`
    );
  }
  return null; // valid
}

/** Bookings of ONE room that overlap the requested window, ordered by start (non-mutating). */
export function findConflicts(room, start, end) {
  const s = toMinutes(start);
  const e = toMinutes(end);
  return room.bookings
    .filter((b) => intervalsOverlap(s, e, toMinutes(b.start), toMinutes(b.end)))
    .slice() // copy before sorting – never reorder the source data (AC5)
    .sort((a, b) => toMinutes(a.start) - toMinutes(b.start));
}

/** Full availability check for the chosen room (AC1–AC5, F3, F5). */
export function checkAvailability(room, { start, end }, now) {
  if (!room) return result(Status.INVALID, "Please select a room first.");
  const invalid = validateTimeRange(start, end, now);
  if (invalid) return invalid;
  if (room.blocked) return result(Status.BLOCKED, `${room.name} is blocked and cannot be booked.`);
  const conflicts = findConflicts(room, start, end);
  if (conflicts.length) {
    const c = conflicts[0];
    return result(Status.CONFLICT, `Not available: overlaps with "${c.title}" (${c.start}–${c.end}).`, { conflicts });
  }
  return result(Status.AVAILABLE, `Available! ${room.name} is free from ${start} to ${end}.`);
}
