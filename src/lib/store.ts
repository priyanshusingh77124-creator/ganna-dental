"use client";

import { useSyncExternalStore } from "react";
import { site } from "@/data/site";
import { addDays, canBook, nowInIndia, sampleDay, type Booking, type Diary, type Now } from "./slots";

/** The diary lives in this browser's storage, shared by both pages. Nothing is sent to a server. */
const KEY = "ganna-dental";
type Saved = { version: 1; /** Sample patients have been added up to this day */ filledTo: string; diary: Diary };
export type Snapshot = { diary: Diary; now: Now };

let saved: Saved | null = null;
let snapshot: Snapshot | null = null;
let saveFailed = false;
const listeners = new Set<() => void>();

function read(): Saved | null {
  try {
    const value = JSON.parse(localStorage.getItem(KEY) ?? "null");
    return value?.version === 1 && Array.isArray(value.diary?.bookings) && value.diary.blocked ? value : null;
  } catch {
    return null;
  }
}

/** Adds sample patients for days that have none yet, and forgets days long gone */
function topUp(value: Saved | null, today: string): Saved {
  const last = addDays(today, site.hours.daysAhead);
  if (value && value.filledTo >= last) return value;
  const diary = value?.diary ?? { bookings: [], blocked: {} };
  const bookings = diary.bookings.filter((b) => b.day >= addDays(today, -7));
  for (let day = value && value.filledTo >= today ? addDays(value.filledTo, 1) : today; day <= last; day = addDays(day, 1)) bookings.push(...sampleDay(day, today));
  return { version: 1, filledTo: last, diary: { ...diary, bookings } };
}

function current(): Snapshot {
  if (!snapshot) {
    const now = nowInIndia();
    saved = topUp(saved ?? read(), now.day);
    snapshot = { diary: saved.diary, now };
  }
  return snapshot;
}

function save(diary: Diary) {
  current();
  saved = { ...saved!, diary };
  snapshot = { diary, now: nowInIndia() };
  try {
    localStorage.setItem(KEY, JSON.stringify(saved));
    saveFailed = false;
  } catch {
    saveFailed = true;
  }
  listeners.forEach((l) => l());
}

const refresh = () => {
  snapshot = null;
  listeners.forEach((l) => l());
};

function subscribe(listener: () => void) {
  const onStorage = (e: StorageEvent) => {
    if (e.key !== KEY && e.key !== null) return;
    saved = null;
    refresh();
  };
  listeners.add(listener);
  window.addEventListener("storage", onStorage);
  // Times pass while the page is open
  const clock = setInterval(refresh, 60_000);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
    clearInterval(clock);
  };
}

/** Null on the server and until the browser's copy has been read */
export const useDiary = () => useSyncExternalStore(subscribe, current, () => null);
export const useSaveFailed = () => useSyncExternalStore(subscribe, () => saveFailed, () => false);

/** Checks again at the moment of booking, because another tab may have taken the time. Returns nothing if it's gone. */
export function book(details: Omit<Booking, "id" | "status">): Booking | undefined {
  saved = read() ?? saved;
  snapshot = null;
  const { diary, now } = current();
  if (!canBook(diary, details, now)) {
    refresh();
    return undefined;
  }
  const booking: Booking = { ...details, id: crypto.randomUUID(), status: "booked" };
  save({ ...diary, bookings: [...diary.bookings, booking] });
  return booking;
}

export function move(id: string, day: string, slot: number): boolean {
  const { diary, now } = current();
  const old = diary.bookings.find((b) => b.id === id);
  if (!old || !canBook(diary, { ...old, day, slot }, now, id)) return false;
  save({ ...diary, bookings: diary.bookings.map((b) => (b.id === id ? { ...b, day, slot, status: "booked" } : b)) });
  return true;
}

export function change(id: string, changes: Partial<Pick<Booking, "status">>) {
  const { diary } = current();
  save({ ...diary, bookings: diary.bookings.map((b) => (b.id === id ? { ...b, ...changes } : b)) });
}

export function cancel(id: string) {
  const { diary } = current();
  save({ ...diary, bookings: diary.bookings.filter((b) => b.id !== id) });
}

export function toggleBlock(day: string, slot: number) {
  const { diary } = current();
  const had = diary.blocked[day] ?? [];
  save({ ...diary, blocked: { ...diary.blocked, [day]: had.includes(slot) ? had.filter((s) => s !== slot) : [...had, slot] } });
}

export function startAgain() {
  try {
    localStorage.removeItem(KEY);
  } catch {}
  saved = null;
  refresh();
}
