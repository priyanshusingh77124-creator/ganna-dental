"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { site } from "@/data/site";
import { addDays, calendarFile, cleanPhone, fill, formatDay, isClosed, minutesOf, slotStates, timeWithHalf, tinyDay, treatmentOf, type Booking as Visit } from "@/lib/slots";
import { book as saveVisit, cancel, move, useDiary, useSaveFailed } from "@/lib/store";
import { Mouth, type Tooth } from "./Mouth";

const { book: copy, card } = site;
const blank: Tooth[] = Array.from({ length: 32 }, () => ({ look: "short", disabled: true }));

export function Booking() {
  const snapshot = useDiary();
  const saveFailed = useSaveFailed();
  const [treatment, setTreatment] = useState(site.treatments[0].id);
  const [pickedDay, setPickedDay] = useState<string>();
  const [slot, setSlot] = useState<number>();
  const [moving, setMoving] = useState<string>();
  const [done, setDone] = useState<{ id: string; moved: boolean }>();
  const [notice, setNotice] = useState("");
  const [errors, setErrors] = useState<{ name?: string; phone?: string }>({});
  const result = useRef<HTMLDivElement>(null);

  // After booking, take the keyboard and screen reader to the card
  useEffect(() => {
    if (!done) return;
    result.current?.focus({ preventScroll: true });
    result.current?.scrollIntoView({ block: "center" });
  }, [done]);

  if (!snapshot) {
    return (
      <div className="mt-10" aria-busy="true">
        <Mouth label={copy.mouth} teeth={blank}>
          <p className="text-lg">{site.loading}</p>
        </Mouth>
      </div>
    );
  }

  const { diary, now } = snapshot;
  const mine = diary.bookings
    .filter((b) => b.mine === "patient" && b.status === "booked" && (b.day > now.day || (b.day === now.day && minutesOf(b.slot) > now.minutes)))
    .sort((a, b) => a.day.localeCompare(b.day) || a.slot - b.slot);
  const shown = done && diary.bookings.find((b) => b.id === done.id);
  const movingVisit = moving ? diary.bookings.find((b) => b.id === moving) : undefined;

  const type = treatmentOf(treatment);
  const days = Array.from({ length: site.hours.daysAhead + 1 }, (_, i) => {
    const day = addDays(now.day, i);
    const free = slotStates(diary, day, type.teeth, now, moving).filter((s) => s === "free").length;
    return { day, free, closed: isClosed(day) };
  });
  const day = pickedDay && pickedDay >= now.day ? pickedDay : (days.find((d) => d.free)?.day ?? now.day);
  const states = slotStates(diary, day, type.teeth, now, moving);
  const chosen = slot !== undefined && states[slot] === "free" ? slot : undefined;
  const dayName = (d: string) => (d === now.day ? copy.today : d === addDays(now.day, 1) ? copy.tomorrow : tinyDay(d));

  const teeth: Tooth[] = states.map((state, i) => {
    if (chosen !== undefined && i >= chosen && i < chosen + type.teeth) return { look: "gold", pressed: true };
    if (state === "free") return { look: "free", pressed: false };
    if (state === "short") return { look: "short", disabled: true, says: copy.tooShort };
    return { look: "gap", disabled: true, says: state === "taken" ? copy.taken : copy.past };
  });

  function finish(id: string, moved: boolean) {
    setDone({ id, moved });
    setSlot(undefined);
    setMoving(undefined);
    setNotice("");
  }

  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (chosen === undefined) return;
    const data = new FormData(e.currentTarget);
    const name = String(data.get("name")).trim();
    const phone = cleanPhone(String(data.get("phone")));
    const wrong = { name: name ? undefined : copy.nameMissing, phone: phone ? undefined : copy.phoneWrong };
    setErrors(wrong);
    if (wrong.name || !phone) {
      (e.currentTarget.elements.namedItem(wrong.name ? "name" : "phone") as HTMLElement).focus();
      return;
    }
    const visit = saveVisit({ day, slot: chosen, treatment, name, phone, note: String(data.get("note")).trim(), mine: "patient" });
    if (visit) finish(visit.id, false);
    else {
      setSlot(undefined);
      setNotice(copy.justTaken);
    }
  }

  const startMove = (visit: Visit) => {
    setMoving(visit.id);
    setTreatment(visit.treatment);
    setPickedDay(visit.day);
    setSlot(undefined);
    setDone(undefined);
    setNotice("");
  };
  const remove = (visit: Visit) => {
    cancel(visit.id);
    setDone(undefined);
    setMoving(undefined);
    setNotice(card.cancelled);
  };

  if (shown) {
    return (
      <div ref={result} tabIndex={-1} className="mt-10 outline-none">
        <Card visit={shown} heading={done.moved ? card.moved : card.heading} onMove={startMove} onCancel={remove} />
        {saveFailed && <p className="mt-4 font-semibold">{site.saveFailed}</p>}
        <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
          <button type="button" onClick={() => setDone(undefined)} className="btn btn-line">
            {card.another}
          </button>
          <Link href={`/desk?day=${shown.day}`} className="text-link py-2">
            {card.desk}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mt-8">
      <p role="status" className="text-lg font-semibold empty:hidden">
        {notice}
      </p>
      {movingVisit ? (
        <p className="flex flex-wrap items-center gap-x-5 text-lg font-semibold">
          {fill(copy.changing, { treatment: treatmentOf(movingVisit.treatment).name.toLowerCase() })}
          <button type="button" onClick={() => finish(movingVisit.id, false)} className="text-link py-2">
            {copy.keep}
          </button>
        </p>
      ) : (
        <>
          {mine.length > 0 && (
            <details className="mb-8 rounded-2xl bg-white px-5 py-3">
              <summary className="cursor-pointer py-1 text-lg font-semibold">
                {card.mine} ({mine.length})
              </summary>
              <div className="space-y-4 py-3">
                {mine.map((visit) => (
                  <Card key={visit.id} visit={visit} onMove={startMove} onCancel={remove} />
                ))}
              </div>
            </details>
          )}
          <fieldset>
            <legend className="text-xl font-semibold">{copy.treatment}</legend>
            <div className="mt-2 grid grid-cols-2 gap-2 md:grid-cols-4">
              {site.treatments.map((t) => (
                <label key={t.id} className="choice">
                  <input type="radio" name="treatment" value={t.id} checked={t.id === treatment} onChange={() => setTreatment(t.id)} className="sr-only" />
                  <span className="block font-semibold">{t.name}</span>
                  <span className="block text-base">
                    {fill(copy.minutes, { n: t.teeth * 15 })}, {t.price}
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
        </>
      )}
      <fieldset className="mt-7 min-w-0">
        <legend className="text-xl font-semibold">{copy.day}</legend>
        <div className="relative -mx-4 mt-1 flex gap-2 overflow-x-auto px-4 py-1.5 sm:-mx-8 sm:px-8 lg:mx-0 lg:grid lg:grid-cols-8 lg:overflow-visible lg:px-0">
          {days.map((d) => (
            <label key={d.day} className="choice shrink-0 px-3! whitespace-nowrap">
              <input
                type="radio"
                name="day"
                checked={d.day === day}
                disabled={d.closed || !d.free}
                onChange={() => {
                  setPickedDay(d.day);
                  setSlot(undefined);
                }}
                className="sr-only"
              />
              <span className="block font-semibold">{dayName(d.day)}</span>
              <span className="block text-base">{d.closed ? copy.closed : d.free ? fill(copy.free, { n: d.free }) : copy.full}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <div className="mt-7">
        <Mouth label={copy.mouth} teeth={teeth} onPick={setSlot}>
          <div aria-live="polite">
            {chosen !== undefined ? (
              <>
                <p className="font-fat text-2xl leading-tight text-gold sm:text-3xl">{fill(copy.chosen, { time: timeWithHalf(chosen), day: formatDay(day) })}</p>
                <p className="mt-1">{fill(copy.chosenText, { treatment: type.name, n: type.teeth * 15, price: type.price })}</p>
              </>
            ) : states.includes("free") ? (
              <>
                <p className="font-fat text-2xl leading-tight sm:text-3xl">{copy.mouth}</p>
                <p className="mt-1">{formatDay(day)}</p>
              </>
            ) : (
              <p className="text-lg">{fill(copy.none, { treatment: type.name.toLowerCase() })}</p>
            )}
          </div>
        </Mouth>
      </div>
      {chosen !== undefined &&
        (movingVisit ? (
          <button type="button" onClick={() => move(movingVisit.id, day, chosen) && finish(movingVisit.id, true)} className="btn btn-go mt-6">
            {copy.change}
          </button>
        ) : (
          <form onSubmit={submit} noValidate className="mt-6 grid gap-5 rounded-3xl bg-white p-5 sm:p-7 md:grid-cols-2">
            <div>
              <label htmlFor="name" className="font-semibold">
                {copy.name}
              </label>
              <input id="name" name="name" autoComplete="name" maxLength={60} aria-invalid={!!errors.name} aria-describedby="name-error" className="field mt-1" />
              <p id="name-error" className="font-semibold text-socket empty:hidden">
                {errors.name}
              </p>
            </div>
            <div>
              <label htmlFor="phone" className="font-semibold">
                {copy.phone}
              </label>
              <input id="phone" name="phone" type="tel" autoComplete="tel" maxLength={20} aria-invalid={!!errors.phone} aria-describedby="phone-error phone-help" className="field mt-1" />
              <p id="phone-error" className="font-semibold text-socket empty:hidden">
                {errors.phone}
              </p>
              <p id="phone-help" className="text-base text-soft">
                {copy.phoneHelp}
              </p>
            </div>
            <div className="md:col-span-2">
              <label htmlFor="note" className="font-semibold">
                {copy.note} <span className="font-normal text-soft">{copy.optional}</span>
              </label>
              <textarea id="note" name="note" rows={2} maxLength={300} placeholder={copy.notePlaceholder} className="field mt-1 block" />
            </div>
            <div className="md:col-span-2">
              <button type="submit" className="btn btn-go">
                {copy.submit}
              </button>
            </div>
          </form>
        ))}
    </div>
  );
}

function Card({ visit, heading, onMove, onCancel }: { visit: Visit; heading?: string; onMove: (v: Visit) => void; onCancel: (v: Visit) => void }) {
  const [sure, setSure] = useState(false);
  const type = treatmentOf(visit.treatment);

  function saveCalendar() {
    const url = URL.createObjectURL(new Blob([calendarFile(visit)], { type: "text/calendar" }));
    const link = Object.assign(document.createElement("a"), { href: url, download: "ganna-dental.ics" });
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return (
    <div className={heading ? "rounded-3xl border-l-[14px] border-gold bg-white p-6 sm:p-8" : "border-t border-edge pt-4 first:border-0 first:pt-0"}>
      {heading && <h2 className="font-fat text-4xl">{heading}</h2>}
      <p className={`font-fat leading-tight ${heading ? "mt-4 text-2xl sm:text-3xl" : "text-xl"}`}>{fill(site.book.chosen, { time: timeWithHalf(visit.slot), day: formatDay(visit.day) })}</p>
      <p className="mt-1 text-lg wrap-anywhere">
        {type.name}, {visit.name}
      </p>
      {heading && <p className="mt-2 text-soft">{card.bring}</p>}
      {sure ? (
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <p className="font-semibold">{card.cancelSure}</p>
          <button type="button" autoFocus onClick={() => setSure(false)} className="btn btn-go">
            {card.cancelNo}
          </button>
          <button type="button" onClick={() => onCancel(visit)} className="btn btn-line">
            {card.cancelYes}
          </button>
        </div>
      ) : (
        <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2">
          <button type="button" onClick={saveCalendar} className={heading ? "btn btn-go" : "text-link py-2"}>
            {card.calendar}
          </button>
          <button type="button" onClick={() => onMove(visit)} className="text-link py-2">
            {card.move}
          </button>
          <button type="button" onClick={() => setSure(true)} className="text-link py-2">
            {card.cancel}
          </button>
        </div>
      )}
    </div>
  );
}
