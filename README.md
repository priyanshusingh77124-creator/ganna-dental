# Ganna Dental

Online booking for a clinic, with a front-desk view. A portfolio demo by [HeadScratch](https://headscratch.vercel.app). The clinic and its patients are made up.

**Live:** https://ganna-dental.vercel.app

- Patients pick a treatment, a day and a free time, then get a card they can add to their calendar
- Only offers times long enough for the treatment, so nothing gets double booked
- Patients can move or cancel, which frees the time straight away
- The front desk marks people as waiting, seen or missed, and adds people who phoned
- Reminders are already written and open in WhatsApp
- Everything is saved in the visitor's browser. Nothing is sent to a server.

Opening it with `?plain` hides the link to the portfolio, for freelance sites that don't allow contact links.

## Run it

```
npm install
npm run dev
npm test
```

## Deploy

`npx vercel deploy --prod`. The Vercel project is not connected to GitHub, so pushes do not deploy by themselves.

## Change it

Wording, treatments, prices and hours are in `src/data/site.ts`. The booking rules are in `src/lib/slots.ts`.

## What it doesn't do

Share the diary between devices, take payments, or send reminders by itself. A real version would add a database, a login for the desk and automatic messages.

## Built with

Next.js 16, TypeScript, Tailwind CSS 4, and the Bagel Fat One and Onest typefaces.
