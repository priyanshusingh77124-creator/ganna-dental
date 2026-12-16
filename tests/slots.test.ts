import assert from "node:assert/strict";
import { test } from "node:test";
import { site } from "../src/data/site.ts";
import { addDays, calendarFile, canBook, cleanPhone, isClosed, nowInIndia, sampleDay, SLOTS, slotsOf, slotStates, timeWithHalf, type Booking, type Diary } from "../src/lib/slots.ts";

const day = "2026-12-21"; // a Monday
const early = { day: "2026-12-20", minutes: 0 };
const booking = (slot: number, treatment = "check", id = "a"): Booking => ({ id, day, slot, treatment, name: "A", phone: "", note: "", status: "booked" });
const diary = (bookings: Booking[], blocked = {}): Diary => ({ bookings, blocked });

test("32 teeth cover both sessions", () => {
  assert.equal(timeWithHalf(0), "9:00 am");
  assert.equal(timeWithHalf(11), "11:45 am");
  assert.equal(timeWithHalf(12), "12:00 pm");
  assert.equal(timeWithHalf(15), "12:45 pm");
  assert.equal(timeWithHalf(16), "5:00 pm");
  assert.equal(timeWithHalf(31), "8:45 pm");
});

test("only offers times that fit", () => {
  const states = slotStates(diary([booking(4)]), day, 3, early);
  assert.equal(states[4], "taken");
  assert.deepEqual([states[1], states[2], states[3]], ["free", "short", "short"]);
  assert.deepEqual([states[13], states[14], states[15]], ["free", "short", "short"], "can't run into the afternoon break");
  assert.deepEqual([states[29], states[30], states[31]], ["free", "short", "short"], "can't run past closing");
});

test("no double bookings, but a booking can move over itself", () => {
  const d = diary([booking(4, "root")]);
  assert.equal(canBook(d, booking(7), early), false);
  assert.equal(canBook(d, booking(5, "root"), early), false);
  assert.equal(canBook(d, booking(5, "root"), early, "a"), true);
  assert.equal(canBook(diary([], { [day]: [8] }), booking(8), early), false);
});

test("times that have passed and Sundays aren't offered", () => {
  const states = slotStates(diary([]), day, 1, { day, minutes: 9 * 60 + 30 });
  assert.deepEqual([states[2], states[3]], ["past", "free"]);
  assert.ok(slotStates(diary([]), "2026-12-20", 1, early).every((s) => s === "past"));
  assert.equal(isClosed("2026-12-20"), true);
});

test("uses India's clock everywhere", () => {
  assert.deepEqual(nowInIndia(new Date("2026-12-20T19:00:00Z")), { day: "2026-12-21", minutes: 30 });
  assert.equal(addDays("2026-12-31", 1), "2027-01-01");
});

test("sample days are steady and never overlap", () => {
  for (let i = 0; i < 60; i++) {
    const d = addDays(day, i);
    const bookings = sampleDay(d, day);
    assert.deepEqual(bookings, sampleDay(d, day));
    const used = bookings.flatMap(slotsOf);
    assert.equal(new Set(used).size, used.length, d);
    assert.ok(used.every((s) => s < SLOTS));
    assert.ok(bookings.every((b) => b.phone === ""));
    if (isClosed(d)) assert.equal(bookings.length, 0);
  }
});

test("tidies Indian mobile numbers", () => {
  for (const ok of ["98765 43210", "+91 98765-43210", "098765 43210", "919876543210"]) assert.equal(cleanPhone(ok), "9876543210");
  for (const bad of ["12345", "1234567890", "", "98765432101"]) assert.equal(cleanPhone(bad), undefined);
});

test("calendar file has the right time in any time zone", () => {
  const file = calendarFile(booking(2, "filling"), new Date("2026-12-20T00:00:00Z"));
  assert.match(file, /DTSTART:20261221T040000Z\r\nDTEND:20261221T044500Z/);
});

test("reminders have every blank filled", () => {
  for (const key of site.desk.reminder.match(/\{\w+\}/g) ?? []) assert.ok(["{name}", "{treatment}", "{day}", "{time}"].includes(key));
});
