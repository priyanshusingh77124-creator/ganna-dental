import type { CSSProperties, ReactNode } from "react";
import { site } from "@/data/site";
import { SLOTS, timeOf, timeWithHalf } from "@/lib/slots";

export type Tooth = { look: "free" | "gold" | "gap" | "short" | "patient"; /** Read out after the time */ says?: string; disabled?: boolean; pressed?: boolean };

const looks: Record<Tooth["look"], string> = { free: "", gold: "tooth-gold", gap: "tooth-gap", short: "tooth-short", patient: "tooth-patient" };
/** Middle teeth sit lower, like a smile */
const curve = (i: number, n: number) => 1 - ((i - (n - 1) / 2) / ((n - 1) / 2)) ** 2;

/** A day as a mouth: 16 morning slots on top, 16 evening slots below. `children` is what the mouth says. */
export function Mouth({ label, teeth, onPick, children }: { label: string; teeth: Tooth[]; onPick?: (slot: number) => void; children: ReactNode }) {
  const row = (from: number, kind: "upper" | "lower") => (
    <ul aria-label={kind === "upper" ? site.book.upper : site.book.lower} className="grid grid-cols-8 gap-x-[3px] gap-y-4 md:grid-cols-16">
      {Array.from({ length: SLOTS / 2 }, (_, i) => {
        const slot = from + i;
        const tooth = teeth[slot];
        return (
          <li key={slot}>
            <button
              type="button"
              disabled={tooth.disabled}
              aria-pressed={tooth.pressed}
              aria-label={`${timeWithHalf(slot)}${tooth.says ? `, ${tooth.says}` : ""}`}
              title={tooth.look === "patient" ? tooth.says : undefined}
              onClick={() => onPick?.(slot)}
              style={{ "--a": curve(i, 16), "--b": curve(i % 8, 8) } as CSSProperties}
              className={`tooth tooth-${kind} ${looks[tooth.look]}`}
            >
              {timeOf(slot)}
            </button>
          </li>
        );
      })}
    </ul>
  );
  return (
    <div role="group" aria-label={label} className="mouth">
      <p aria-hidden="true" className="mb-1 px-2 font-semibold">
        {site.book.upper}
      </p>
      {row(0, "upper")}
      <div className="mx-1 mt-6 mb-1 flex min-h-24 flex-col items-center justify-center rounded-[2rem] bg-throat px-4 py-3 text-center text-white md:mx-[8%] md:mt-10 md:mb-0">{children}</div>
      <p aria-hidden="true" className="mt-2 mb-1 px-2 font-semibold">
        {site.book.lower}
      </p>
      {row(SLOTS / 2, "lower")}
    </div>
  );
}
