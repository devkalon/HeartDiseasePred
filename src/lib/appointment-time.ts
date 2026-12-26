// Existing bookings use both HTML time inputs and AM/PM labels.
export function slotMinutes(time: string) {
  const match = /^(\d{1,2}):(\d{2})(?:\s*([AP]M))?$/i.exec(time.trim());
  if (!match) return Infinity;
  const [, hours, minutes, period] = match;
  const hour = period ? Number(hours) % 12 + (period.toUpperCase() === "PM" ? 12 : 0) : Number(hours);
  return hour * 60 + Number(minutes);
}
