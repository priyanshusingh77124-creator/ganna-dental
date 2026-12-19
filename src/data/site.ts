/**
 * ALL wording, treatments, hours and sample patients live in this file.
 * The clinic, its dentist and its patients are made up.
 */
export type Treatment = { id: string; name: string; /** How many 15-minute teeth it takes */ teeth: number; price: string };

export const site = {
  name: "Ganna Dental",
  title: "Ganna Dental: pick a tooth, book a time",
  description: "A demo booking page for a made-up dental clinic. Patients pick a free time, and the front desk sees it straight away.",
  url: "https://ganna-dental.vercel.app",
  skipLink: "Skip to booking",
  newTab: "(opens in a new tab)",
  /** Personal previews for cold messages: ?for=Business+Name&city=City. See PreviewFor. */
  preview: {
    names: ["Ganna Dental"],
    madeFor: "Preview made for {name}.",
    note: "The dentist, treatments and times here are made up. Yours would take real bookings for your clinic.",
    cta: "Make it mine",
    dismiss: "Close the preview bar",
    whatsapp: "919555895510",
    message: "Hi Priyanshu! I saw the online booking preview you made for {name}. I’d like to talk about one like it.",
    newTab: "(opens in a new tab)",
  },
  loading: "Opening the diary…",
  saveFailed: "Your browser isn’t letting this page save, so changes will go when you close it.",
  nav: [
    { label: "Book", href: "/" },
    { label: "Front desk", href: "/desk" },
  ],

  /** Upper teeth start at 9 am, lower teeth at 5 pm. 16 teeth of 15 minutes each. */
  hours: { upper: 9 * 60, lower: 17 * 60, closedWeekday: 0, daysAhead: 14 },

  treatments: [
    { id: "check", name: "Check-up", teeth: 1, price: "₹300" },
    { id: "clean", name: "Cleaning", teeth: 2, price: "₹900" },
    { id: "filling", name: "Filling", teeth: 3, price: "from ₹1,200" },
    { id: "root", name: "Root canal visit", teeth: 4, price: "from ₹3,500" },
  ] as Treatment[],

  book: {
    heading: "Pick a tooth, that’s your time",
    text: "We named the clinic after ganna, sugarcane, because you need good teeth to chew it. Upper teeth are mornings, lower teeth are evenings. A gap means it’s taken.",
    demo: "This is a demo. The clinic is made up, and what you type stays in your browser.",
    treatment: "What do you need?",
    minutes: "{n} min",
    day: "Which day?",
    closed: "Closed",
    full: "Full",
    free: "{n} free",
    today: "Today",
    tomorrow: "Tomorrow",
    mouth: "Pick a time",
    upper: "Morning, upper teeth",
    lower: "Evening, lower teeth",
    taken: "taken",
    tooShort: "not enough time for this treatment",
    past: "gone",
    none: "Nothing’s free that day for a {treatment}. Try another day.",
    chosen: "{time}, {day}",
    chosenText: "{treatment}, about {n} minutes, {price}",
    name: "Your name",
    phone: "Mobile number",
    phoneHelp: "10 digits. It’s only for this demo, so a made-up one is fine.",
    note: "Anything we should know?",
    notePlaceholder: "For example: scared of needles, or a tooth hurts with cold water",
    optional: "(optional)",
    nameMissing: "Please add a name for the appointment.",
    phoneWrong: "That doesn’t look like a 10-digit mobile number.",
    submit: "Book this time",
    justTaken: "Someone just took that time. Please pick another tooth.",
    change: "Move to this time",
    keep: "Keep the old time",
    changing: "Pick a new tooth to move your {treatment}.",
  },

  card: {
    heading: "You’re booked",
    moved: "Moved. See you then",
    bring: "Please come five minutes early, and bring any old X-rays.",
    calendar: "Add to my calendar",
    move: "Change the time",
    cancel: "Cancel it",
    cancelSure: "Cancel this appointment?",
    cancelYes: "Yes, cancel it",
    cancelNo: "No, keep it",
    cancelled: "Cancelled. The time is free for someone else now.",
    another: "Book another",
    desk: "See how the front desk sees it",
    mine: "Your appointments",
  },

  desk: {
    title: "Front desk",
    heading: "Front desk",
    text: "This is the clinic’s side. Anything booked on the other page turns up here straight away. A real one would have a login.",
    previous: "Day before",
    next: "Day after",
    summary: { booked: "to come", arrived: "waiting", done: "seen", missed: "didn’t come", free: "slots free" },
    empty: "Nobody’s booked yet.",
    closed: "The clinic is closed on Sundays.",
    list: "Appointments",
    status: { booked: "To come", arrived: "Waiting", done: "Seen", missed: "Didn’t come" },
    statusLabel: "Status for {name}",
    remind: "Remind on WhatsApp",
    reminder:
      "Hello {name}, this is Ganna Dental. You have a {treatment} on {day} at {time}. Please come five minutes early. Reply here if you need to change it.",
    cancel: "Cancel",
    isNew: "Booked here",
    mouth: "The day at a glance",
    mouthText: "Tap a free tooth to keep it for yourself: lunch, a delivery, a break. Tap again to give it back.",
    blocked: "kept free",
    block: "keep this time",
    unblock: "give this time back",
    addHeading: "Add someone who called",
    addTreatment: "What they need",
    addTime: "Time",
    addName: "Their name",
    add: "Add to the day",
    added: "{name} is in at {time}.",
    addNone: "No gap is long enough for that today.",
    reset: "Start the demo again",
  },

  how: {
    heading: "What this would do for a real clinic",
    points: [
      { title: "Fewer calls", text: "People book at night, when the phone isn’t answered. They see what’s free and pick it." },
      { title: "No double bookings", text: "A root canal takes four slots and a check-up takes one. The page only offers times that really fit." },
      { title: "Fewer empty chairs", text: "Reminders are already written, and one tap opens WhatsApp. When someone cancels, the time opens up again." },
      { title: "Works for anyone with a diary", text: "Salons, tutors, physios and photographers have the same problem. Only the teeth would change." },
    ],
  },

  footer: {
    text: "Ganna Dental is a demo by HeadScratch. The clinic, the dentist and the patients are made up.",
    link: "Want one for your business?",
    href: "https://headscratch.in/#contact",
  },

  notFound: { heading: "There’s no page here", link: "Back to booking" },

  /** Sample patients. No phone numbers, so nobody real can be messaged. */
  patients: [
    "Kavya Menon", "Ishaan Batra", "Rukmini Das", "Joseph Pinto", "Farah Qureshi", "Tenzin Dorje", "Manpreet Gill", "Aditi Kulkarni",
    "Harish Nair", "Zoya Merchant", "Pallavi Joshi", "Sameer Khan", "Lata Bisht", "Debjani Roy", "Arvind Rao", "Nandini Shetty",
  ],
};
