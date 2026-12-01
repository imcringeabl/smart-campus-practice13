// Time helpers – the ONLY place where "HH:MM" strings are parsed.

export const OPEN_MIN = 8 * 60; // 08:00
export const CLOSE_MIN = 20 * 60; // 20:00
export const MAX_DURATION_MIN = 120;

const TIME_RE = /^([01]\d|2[0-3]):([0-5]\d)$/;

/** "HH:MM" -> minutes since midnight, or NaN for malformed input. */
export function toMinutes(hhmm) {
  const m = TIME_RE.exec(String(hhmm ?? "").trim());
  return m ? Number(m[1]) * 60 + Number(m[2]) : NaN;
}

/** Duration of an interval of "HH:MM" strings, in minutes. */
export function durationMinutes(start, end) {
  return toMinutes(end) - toMinutes(start);
}

/** Half-open interval overlap: [aStart, aEnd) and [bStart, bEnd). Touching is NOT overlap. */
export function intervalsOverlap(aStart, aEnd, bStart, bEnd) {
  return aStart < bEnd && bStart < aEnd;
}
