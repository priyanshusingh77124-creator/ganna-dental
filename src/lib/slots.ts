import { site, type Treatment } from "../data/site.ts";

/** A day has 32 slots, numbered like teeth: 0–15 in the morning, 16–31 in the evening. */
export const SLOTS = 32;
const HALF = SLOTS / 2;

export type Status = "booked" | "arrived" | "done" | "missed";
export type Booking = {
  id: string;
  day: string;
  slot: number;
  treatment: string;
  name: string;
  phone: string;
  note: string;
  status: Status;
  /** Made in this browser, not part of the sample day */
  mine?: "patient" | "desk";
};
export type Diary = { bookings: Booking[]; /** Slots the clinic keeps for itself, by day */ blocked: Record<string, number[]> };
export type Now = { day: string; minutes: number };

export const treatmentOf = (id: string): Treatment => site.treatments.find((t) => t.id === id) ?? site.treatments[0];

export function minutesOf(slot: number): number {
  return slot < HALF ? site.hours.upper + slot * 15 : site.hours.lower + (slot - HALF) * 15;
}

export function timeOf(slot: number): string {
  const minutes = minutesOf(slot);
  const hour = Math.floor(minutes / 60);
  return `${hour > 12 ? hour - 12 : hour}:${String(minutes % 60).padStart(2, "0")}`;
}
export const timeWithHalf = (slot: number) => `${timeOf(slot)} ${minutesOf(slot) < 720 ? "am" : "pm"}`;

/** The clinic's clock, wherever the visitor is */
export function nowInIndia(date = new Date()): Now {
  const ist = new Date(date.getTime() + 330 * 60_000);
  return { day: ist.toISOString().slice(0, 10), minutes: ist.getUTCHours() * 60 + ist.getUTCMinutes() };
}

const asDate = (day: string) => new Date(`${day}T00:00:00Z`);
export function addDays(day: string, n: number): string {
  const date = asDate(day);
  date.setUTCDate(date.getUTCDate() + n);
  return date.toISOString().slice(0, 10);
}
export const isClosed = (day: string) => asDate(day).getUTCDay() === site.hours.closedWeekday;
/** "Mon 21", for small spaces */
export const tinyDay = (day: string) => new Intl.DateTimeFormat("en-GB", { timeZone: "UTC", weekday: "short", day: "numeric" }).format(asDate(day)).replace(",", "");
export const formatDay = (day: string) =>
  new Intl.DateTimeFormat("en-GB", { timeZone: "UTC", weekday: "long", day: "numeric", month: "long" }).format(asDate(day));

export const slotsOf = (b: Pick<Booking, "slot" | "treatment">) => Array.from({ length: treatmentOf(b.treatment).teeth }, (_, i) => b.slot + i);

/** Every slot that's in use that day, leaving out one booking when it's being moved. People who didn't come still held their time. */
export function takenSlots(diary: Diary, day: string, except?: string): Set<number> {
  const taken = new Set(diary.blocked[day] ?? []);
  for (const b of diary.bookings) if (b.day === day && b.id !== except) slotsOf(b).forEach((s) => taken.add(s));
  return taken;
}

export type SlotState = "free" | "taken" | "past" | "short";

/** What each slot looks like to someone who needs `teeth` slots in a row */
export function slotStates(diary: Diary, day: string, teeth: number, now: Now, except?: string): SlotState[] {
  const taken = takenSlots(diary, day, except);
  return Array.from({ length: SLOTS }, (_, slot) => {
    if (taken.has(slot)) return "taken";
    if (isClosed(day) || day < now.day || (day === now.day && minutesOf(slot) <= now.minutes)) return "past";
    for (let i = 1; i < teeth; i++) {
      const next = slot + i;
      // A visit can't run over the afternoon break or past closing
      if (next >= SLOTS || (slot < HALF) !== (next < HALF) || taken.has(next)) return "short";
    }
    return "free";
  });
}

export const canBook = (diary: Diary, b: Pick<Booking, "day" | "slot" | "treatment">, now: Now, except?: string) =>
  slotStates(diary, b.day, treatmentOf(b.treatment).teeth, now, except)[b.slot] === "free";

/** Indian mobile numbers, with or without +91, 0 or spaces */
export function cleanPhone(typed: string): string | undefined {
  const digits = typed.replace(/\D/g, "").replace(/^(?:91|0)(?=\d{10}$)/, "");
  return /^[6-9]\d{9}$/.test(digits) ? digits : undefined;
}

/** Random-looking but the same for a given day, so the sample clinic doesn't reshuffle on refresh */
function dice(seed: string) {
  let h = 2166136261;
  for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return ((h ^= h >>> 16) >>> 0) / 4294967296;
  };
}

/** A believable day of sample patients. Nearer days are fuller. */
export function sampleDay(day: string, today: string): Booking[] {
  if (isClosed(day)) return [];
  const roll = dice(day);
  const ahead = Math.round((asDate(day).getTime() - asDate(today).getTime()) / 86_400_000);
  const busy = Math.max(0.1, 0.3 - ahead * 0.015);
  const bookings: Booking[] = [];
  const names = [...site.patients];
  for (let slot = 0; slot < SLOTS; ) {
    const treatment = site.treatments[[0, 0, 0, 1, 1, 2, 3][Math.floor(roll() * 7)]];
    const fits = slot + treatment.teeth <= (slot < HALF ? HALF : SLOTS);
    if (roll() < busy && fits && names.length) {
      const [name] = names.splice(Math.floor(roll() * names.length), 1);
      bookings.push({ id: `${day}-${slot}`, day, slot, treatment: treatment.id, name, phone: "", note: "", status: "booked" });
      slot += treatment.teeth;
    } else slot += 1;
  }
  return bookings;
}

const escapeIcs = (text: string) => text.replace(/([\;,])/g, "\\$1").replace(/\n/g, "\\n");
export function calendarFile(b: Booking, stamp = new Date()): string {
  const utc = (minutes: number) =>
    new Date(asDate(b.day).getTime() + (minutes - 330) * 60_000).toISOString().replace(/[-:]|\.\d+/g, "");
  const treatment = treatmentOf(b.treatment);
  const start = minutesOf(b.slot);
  return [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Ganna Dental demo//EN", "BEGIN:VEVENT",
    `UID:${b.id}@ganna-dental.vercel.app`,
    `DTSTAMP:${stamp.toISOString().replace(/[-:]|\.\d+/g, "")}`,
    `DTSTART:${utc(start)}`, `DTEND:${utc(start + treatment.teeth * 15)}`,
    `SUMMARY:${escapeIcs(`${treatment.name} at ${site.name} (demo)`)}`,
    "BEGIN:VALARM", "TRIGGER:-PT2H", "ACTION:DISPLAY", `DESCRIPTION:${escapeIcs(treatment.name)}`, "END:VALARM",
    "END:VEVENT", "END:VCALENDAR", "",
  ].join("\r\n");
}

export const fill = (text: string, values: Record<string, string | number>) =>
  text.replace(/\{(\w+)\}/g, (all, key: string) => String(values[key] ?? all));
