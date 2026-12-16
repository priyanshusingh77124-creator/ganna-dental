@AGENTS.md

# Ganna Dental (clinic booking)

## Goal
A freelance portfolio demo: patients book a free time, and the clinic's front desk runs the day. The clinic, dentist and patients are fictional.

## Stack
- Next.js 16 (App Router, TypeScript, Turbopack), Tailwind CSS v4 (tokens in `@theme` in `src/app/globals.css`). No other libraries.
- No server or database: the diary is in the visitor's browser (`src/lib/store.ts`, key `ganna-dental`). Both pages share it.
- Read `node_modules/next/dist/docs/` before using a Next API.

## Pages
`/` patients book, move and cancel. `/desk` the clinic's day; `?day=2026-12-21` opens on that day.

## Design direction: "pick a tooth"
Ganna is sugarcane, which needs good teeth to chew. A day is a mouth: 16 upper teeth are the morning's 15-minute slots, 16 lower teeth the evening's. Taken times are gaps and yours turns gold.

| Token | Hex | Use |
|---|---|---|
| `juice` | `#E4F2C9` | Page background, the colour of cane juice |
| `cane` / `leaf` | `#15402B` / `#2A7343` | Text and main buttons / hover and booked teeth at the desk |
| `gum` / `socket` / `throat` | `#F0849A` / `#B03A57` / `#651930` | The mouth, gaps in it, and where it speaks |
| `gold` | `#F7C23C` | The chosen time, and "booked here" |
| `soft` / `edge` | `#46604F` / `#A9C48A` | Secondary text / thin lines |

- **Type:** Bagel Fat One (round as molars) for the name, headings and times. Onest for the rest.
- **Signature:** the mouth. The stick of sugarcane is the only divider.

## Rules
- **All wording, treatments, hours and sample names live in `src/data/site.ts`.**
- Booking rules are in `src/lib/slots.ts`. Run `npm test` after any change there. A visit can't cross the afternoon break or run past closing.
- The clinic runs on India's clock, whatever the visitor's is. Days are `YYYY-MM-DD` text, never a local `Date`.
- `book()` checks the time is still free at the moment of saving.
- **Never put a phone number on a sample patient:** it could belong to a real person.
- Mobile-first, Lighthouse 90+ on mobile, WCAG AA, one h1 per page. Screenshots at 375, 768 and 1440 px after UI changes.
- Push after each commit (branch `main`). Never commit `.env*` files or secrets.
