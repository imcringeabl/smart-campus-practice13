// Room catalog – fictional data only. Deep-frozen so no module can mutate it (AC5).

export const CURRENT_TIME = "09:30"; // fixed "current time" for the demo

export const EQUIPMENT = Object.freeze(["projector", "whiteboard", "video-conf", "computers"]);

function deepFreeze(obj) {
  Object.values(obj).forEach((v) => {
    if (v && typeof v === "object" && !Object.isFrozen(v)) deepFreeze(v);
  });
  return Object.freeze(obj);
}

export const ROOMS = deepFreeze([
  {
    id: "R101",
    name: "Room 101 (Main Building)",
    capacity: 30,
    equipment: ["projector", "whiteboard"],
    blocked: false,
    bookings: [
      { start: "10:00", end: "11:00", title: "Algorithms lecture" },
      { start: "12:30", end: "13:30", title: "Club meeting" },
      { start: "15:00", end: "16:30", title: "Database lab" },
    ],
  },
  {
    id: "R204",
    name: "Room 204 (Seminar)",
    capacity: 12,
    equipment: ["whiteboard", "video-conf"],
    blocked: false,
    bookings: [
      { start: "11:00", end: "12:00", title: "Thesis consultation" },
      { start: "14:00", end: "15:30", title: "Study group" },
    ],
  },
  {
    id: "LAB3",
    name: "Computer Lab 3",
    capacity: 24,
    equipment: ["projector", "computers", "whiteboard"],
    blocked: false,
    bookings: [
      { start: "09:00", end: "10:30", title: "Python practice" },
      { start: "13:00", end: "15:00", title: "SQL workshop" },
    ],
  },
  {
    id: "HALL",
    name: "Assembly Hall",
    capacity: 120,
    equipment: ["projector", "video-conf"],
    blocked: true, // under maintenance
    bookings: [],
  },
  {
    id: "R305",
    name: "Room 305 (Quiet room)",
    capacity: 6,
    equipment: [],
    blocked: false,
    bookings: [{ start: "16:00", end: "17:00", title: "Mentoring" }],
  },
]);
