"use client";

import { useState, type FormEvent } from "react";
import { site } from "@/data/site";
import { addDays, cleanPhone, fill, formatDay, isClosed, slotsOf, slotStates, timeWithHalf, treatmentOf, type Booking, type Status } from "@/lib/slots";
import { book, cancel, change, startAgain, toggleBlock, useDiary, useSaveFailed } from "@/lib/store";
import { Mouth, type Tooth } from "./Mouth";

const { desk } = site;
const statuses = Object.keys(desk.status) as Status[];

/** /desk?day=2026-12-21 opens on that day. Only read in the browser, once the diary has loaded. */
function dayFromLink(first: string, last: string) {
  const day = new URLSearchParams(window.location.search).get("day") ?? "";
  return /^\d{4}-\d\d-\d\d$/.test(day) && day >= first && day <= last ? day : undefined;
}

export function Desk() {
  const snapshot = useDiary();
  const saveFailed = useSaveFailed();
  const [picked, setPicked] = useState<string>();
  if (!snapshot) return <p className="mt-8 min-h-[40rem] text-lg">{site.loading}</p>;

  const { diary, now } = snapshot;
  const first = addDays(now.day, -7);
  const last = addDays(now.day, site.hours.daysAhead);
  const firstOpen = isClosed(now.day) ? addDays(now.day, 1) : now.day;
  const day = picked ?? dayFromLink(first, last) ?? firstOpen;
  const bookings = diary.bookings.filter((b) => b.day === day).sort((a, b) => a.slot - b.slot);
  const states = slotStates(diary, day, 1, now);
  const blocked = new Set(diary.blocked[day] ?? []);
  const owner = new Map(bookings.flatMap((b) => slotsOf(b).map((s) => [s, b] as const)));
  const count = (status: Status) => bookings.filter((b) => b.status === status).length;

  const teeth: Tooth[] = states.map((state, slot) => {
    const b = owner.get(slot);
    if (b) return { look: "patient", disabled: true, says: `${b.name}, ${treatmentOf(b.treatment).name}` };
    if (blocked.has(slot)) return { look: "gap", says: `${desk.blocked}, ${desk.unblock}`, pressed: true };
    if (state === "free") return { look: "free", says: desk.block, pressed: false };
    return { look: "short", disabled: true, says: site.book.past };
  });

  return (
    <div className="mt-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-fat text-3xl" aria-live="polite">
          {formatDay(day)}
        </h2>
        <div className="flex gap-2">
          <button type="button" disabled={day <= first} onClick={() => setPicked(addDays(day, -1))} className="btn btn-line disabled:opacity-50">
            {desk.previous}
          </button>
          <button type="button" disabled={day >= last} onClick={() => setPicked(addDays(day, 1))} className="btn btn-line disabled:opacity-50">
            {desk.next}
          </button>
        </div>
      </div>
      {saveFailed && <p className="mt-3 font-semibold">{site.saveFailed}</p>}
      {isClosed(day) ? (
        <p className="mt-6 text-lg">{desk.closed}</p>
      ) : (
        <>
          <p className="mt-1 text-lg">
            {[
              `${count("booked")} ${desk.summary.booked}`,
              ...(["arrived", "done", "missed"] as const).filter(count).map((s) => `${count(s)} ${desk.summary[s]}`),
              `${states.filter((s) => s === "free").length} ${desk.summary.free}`,
            ].join(", ")}
          </p>
          <div className="mt-5">
            <Mouth label={desk.mouth} teeth={teeth} onPick={(slot) => toggleBlock(day, slot)}>
              <p className="max-w-[52ch] text-pretty">{desk.mouthText}</p>
            </Mouth>
          </div>
          <div className="mt-12 grid gap-x-14 gap-y-12 lg:grid-cols-[minmax(0,1fr)_19rem] lg:items-start">
            <section aria-labelledby="list">
              <h2 id="list" className="font-fat text-3xl">
                {desk.list}
              </h2>
              {bookings.length === 0 && <p className="mt-3">{desk.empty}</p>}
              <ul className="mt-2">
                {bookings.map((b) => (
                  <Row key={b.id} booking={b} />
                ))}
              </ul>
            </section>
            <AddForm key={day} day={day} />
          </div>
        </>
      )}
      <button
        type="button"
        onClick={() => {
          startAgain();
          setPicked(undefined);
        }}
        className="text-link mt-10 py-2"
      >
        {desk.reset}
      </button>
    </div>
  );
}

function Row({ booking: b }: { booking: Booking }) {
  const treatment = treatmentOf(b.treatment);
  const text = fill(desk.reminder, { name: b.name, treatment: treatment.name.toLowerCase(), day: formatDay(b.day), time: timeWithHalf(b.slot) });
  // Without a number, WhatsApp asks who to send it to
  const href = `https://wa.me/${b.phone ? `91${b.phone}` : ""}?text=${encodeURIComponent(text)}`;
  return (
    <li className="grid grid-cols-[5.5rem_minmax(0,1fr)] gap-x-4 border-t border-edge py-4">
      <p className="font-fat text-xl leading-7">{timeWithHalf(b.slot)}</p>
      <div>
        <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
          <div className="min-w-0">
            <h3 className={`text-lg leading-7 font-semibold wrap-anywhere ${b.status === "missed" ? "line-through" : ""}`}>{b.name}</h3>
            <p>
              {treatment.name}, {fill(site.book.minutes, { n: treatment.teeth * 15 })}
              {b.mine === "patient" && <span className="ml-2 rounded bg-gold px-2 font-semibold">{desk.isNew}</span>}
            </p>
            {b.note && <p className="text-soft wrap-anywhere">“{b.note}”</p>}
          </div>
          <select aria-label={fill(desk.statusLabel, { name: b.name })} value={b.status} onChange={(e) => change(b.id, { status: e.target.value as Status })} className="field w-auto!">
            {statuses.map((s) => (
              <option key={s} value={s}>
                {desk.status[s]}
              </option>
            ))}
          </select>
        </div>
        {b.status === "booked" && (
          <p className="mt-1 flex flex-wrap gap-x-6">
            <a href={href} target="_blank" rel="noopener" className="text-link py-1.5">
              {desk.remind}
              <span className="sr-only">
                : {b.name} {site.newTab}
              </span>
            </a>
            <button type="button" onClick={() => cancel(b.id)} className="text-link py-1.5">
              {desk.cancel}
              <span className="sr-only">: {b.name}</span>
            </button>
          </p>
        )}
      </div>
    </li>
  );
}

function AddForm({ day }: { day: string }) {
  const snapshot = useDiary();
  const [treatment, setTreatment] = useState(site.treatments[0].id);
  const [added, setAdded] = useState("");
  const [errors, setErrors] = useState<{ name?: string; phone?: string }>({});
  if (!snapshot) return null;
  const free = slotStates(snapshot.diary, day, treatmentOf(treatment).teeth, snapshot.now).flatMap((s, i) => (s === "free" ? [i] : []));

  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const name = String(data.get("name")).trim();
    const typed = String(data.get("phone")).trim();
    const phone = cleanPhone(typed);
    setErrors({ name: name ? undefined : site.book.nameMissing, phone: typed && !phone ? site.book.phoneWrong : undefined });
    if (!name || (typed && !phone)) return;
    const visit = book({ day, slot: Number(data.get("slot")), treatment, name, phone: phone ?? "", note: "", mine: "desk" });
    setAdded(visit ? fill(desk.added, { name, time: timeWithHalf(visit.slot) }) : site.book.justTaken);
    if (visit) form.reset();
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-4 rounded-3xl bg-white p-5 sm:p-6">
      <h2 className="font-fat text-2xl leading-tight">{desk.addHeading}</h2>
      <div>
        <label htmlFor="add-treatment" className="font-semibold">
          {desk.addTreatment}
        </label>
        <select id="add-treatment" value={treatment} onChange={(e) => setTreatment(e.target.value)} className="field mt-1">
          {site.treatments.map((t) => (
            <option key={t.id} value={t.id}>
              {t.name}, {fill(site.book.minutes, { n: t.teeth * 15 })}
            </option>
          ))}
        </select>
      </div>
      {free.length === 0 ? (
        <p>{desk.addNone}</p>
      ) : (
        <>
          <div>
            <label htmlFor="add-slot" className="font-semibold">
              {desk.addTime}
            </label>
            <select id="add-slot" name="slot" className="field mt-1">
              {free.map((s) => (
                <option key={s} value={s}>
                  {timeWithHalf(s)}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="add-name" className="font-semibold">
              {desk.addName}
            </label>
            <input id="add-name" name="name" autoComplete="off" maxLength={60} aria-invalid={!!errors.name} aria-describedby="add-name-error" className="field mt-1" />
            <p id="add-name-error" className="font-semibold text-socket empty:hidden">
              {errors.name}
            </p>
          </div>
          <div>
            <label htmlFor="add-phone" className="font-semibold">
              {site.book.phone} <span className="font-normal text-soft">{site.book.optional}</span>
            </label>
            <input id="add-phone" name="phone" type="tel" autoComplete="off" maxLength={20} aria-invalid={!!errors.phone} aria-describedby="add-phone-error" className="field mt-1" />
            <p id="add-phone-error" className="font-semibold text-socket empty:hidden">
              {errors.phone}
            </p>
          </div>
          <button type="submit" className="btn btn-go w-full">
            {desk.add}
          </button>
        </>
      )}
      <p role="status" className="font-semibold empty:hidden">
        {added}
      </p>
    </form>
  );
}
