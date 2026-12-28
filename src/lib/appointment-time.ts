// Existing bookings use both HTML time inputs and AM/PM labels.
export function slotMinutes(time: string) {
  const match = /^(\d{1,2}):(\d{2})(?:\s*([AP]M))?$/i.exec(time.trim());
  if (!match) return Infinity;
  const [, hours, minutes, period] = match;
  const hour = period ? Number(hours) % 12 + (period.toUpperCase() === "PM" ? 12 : 0) : Number(hours);
  return hour * 60 + Number(minutes);
}

// Appointment dates are calendar days stored at UTC midnight, with a separate clinic time.
export const patientSlots = ["09:00 AM", "10:00 AM", "11:00 AM", "02:00 PM", "03:00 PM", "04:00 PM"];

export function clinicClock(timeZone: string, now = new Date()) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone, year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit", hourCycle: "h23",
  }).formatToParts(now);
  const part = (name: string) => parts.find(p => p.type === name)!.value;
  return { day: [part("year"), part("month"), part("day")].join("-"), minutes: Number(part("hour")) * 60 + Number(part("minute")) };
}

export function isFutureSlot(date: string, time: string, clock: ReturnType<typeof clinicClock>) {
  const day = date.slice(0, 10);
  return day > clock.day || (day === clock.day && slotMinutes(time) > clock.minutes);
}

export function availableSlots(day: string, taken: { time: string }[], clock: ReturnType<typeof clinicClock>) {
  const busy = new Set(taken.map(a => slotMinutes(a.time)));
  return patientSlots.filter(time => isFutureSlot(day, time, clock) && !busy.has(slotMinutes(time)));
}
