/**
 * Copy of /lp/movers-portland, as supplied by the client on 05.12.2026.
 *
 * Review texts are quoted word for word, typos included: do not edit them.
 * Ratings and review counts are the ones the client gave for this page.
 * Rates live in calc.ts; prose that repeats a rate ("$125/hr" in the FAQ)
 * has to be updated by hand when a rate changes.
 */

export const RATINGS = {
  yelp: { score: "4.7", count: "531" },
  google: { score: "4.8", count: "390" },
} as const;

export const INCLUDED = [
  "Stairs and long carries",
  "Taking furniture apart and putting it back together",
  "Blankets, shrink wrap, tape and wardrobe boxes come with the crew",
  "Packing by the crew, at the same hourly rate",
  "A call from the crew about 30 minutes before they arrive",
  "Truck, tools and moving equipment",
  "Basic coverage: $0.60 per lb per item",
] as const;

export const PRICED_SEPARATELY = [
  { item: "Items over 300 lb", price: "$150" },
  { item: "Piano", price: "$200" },
  { item: "Moving boxes, small to large", price: "$4-$6" },
  { item: "Packing paper or 24″ bubble wrap, per roll", price: "$55" },
  { item: "48″ bubble wrap, per roll", price: "$99" },
  { item: "Keep a wardrobe box after the move", price: "$25" },
  { item: "Extra truck", price: "$200" },
  { item: "Belongings kept in the truck overnight", price: "$200/night" },
  { item: "Certificate of Insurance (COI) for your building", price: "$50" },
  { item: "Work after 8 hours", price: "1.5× rate" },
] as const;

export const PRICE_FACTS = [
  {
    title: "3-hour minimum",
    text: "After 3 hours, you pay per 15 minutes, not for a full extra hour.",
  },
  {
    title: "$30 gas",
    text: "One charge per move in the Portland metro area. Outside the metro: $80. Some larger jobs: $100.",
  },
] as const;

export type Review = {
  text: string;
  name: string;
  /** Second line under the name: source and month, or the city. */
  meta: string;
  source: "google" | "yelp";
  /** Link to this exact review. Yelp reviews link to the business page instead. */
  url?: string;
};

export const REVIEWS: Review[] = [
  {
    text: "Kirill and Alex were just wonderful. They showed up promptly, and were in touch before they arrived. They treated my family heirlooms like their own precious furniture. There were wet leaves on this autumn day, and many stairs to my upper apartment. They wrapped and moved everything safely fo rain and transport. At unloading they unwrapped and put everything in the rooms also. Thank you for doing such a nice job!",
    name: "Ramona Ford",
    meta: "Google · November 2026",
    source: "google",
    url: "https://www.google.com/maps/reviews/data=!4m6!14m5!1m4!2m3!1sCi9DQUlRQUNvZENodHljRjlvT2xoWFNHd3dPRGhXWjI1VU1WUmhaa014U0ZsRWJWRRAB!2m1!1s0x0:0x0!3m1!1sen",
  },
  {
    text: "We had a great experience with Goat Movers today! The team arrived on time, was professional and flexible, and packed and moved everything efficiently and with care. Even in the rain, they kept the move clean and organized, and everything arrived without any damage. Their pricing was also lower than several other movers we considered, making them an excellent value. I highly recommend Goat Movers for moves big or small!",
    name: "Badri Malynur",
    meta: "Google · November 2026",
    source: "google",
    url: "https://www.google.com/maps/reviews/data=!4m6!14m5!1m4!2m3!1sCi9DQUlRQUNvZENodHljRjlvT21KV016QmZMVFZKWWs5UFprVXlOa3MxWkdKd1ZuYxAB!2m1!1s0x0:0x0!3m1!1sen",
  },
  {
    text: "Kirill Mohamed Rustum and Ali. The movers were professional, friendly, and hardworking. They handled my belongings with care and worked efficiently throughout the move. Communication was clear, and everything went smoothly. I’d gladly recommend them to anyone looking for reliable movers.",
    name: "usaedai",
    meta: "Google · November 2026",
    source: "google",
    url: "https://www.google.com/maps/reviews/data=!4m6!14m5!1m4!2m3!1sCi9DQUlRQUNvZENodHljRjlvT2tsc1RXOUtRbWRLYlVGQldHcDZkMmRaTFVab2RWRRAB!2m1!1s0x0:0x0!3m1!1sen",
  },
  {
    text: "Lovely experience with Goat movers, very professional and fast movers. Totally recommend them to everyone who is looking for reliable movers!!!",
    name: "Stephanie Harmon",
    meta: "Google · November 2026",
    source: "google",
    url: "https://www.google.com/maps/reviews/data=!4m6!14m5!1m4!2m3!1sCi9DQUlRQUNvZENodHljRjlvT2xJdGQyeFJUbWRxTVZBMlMwWnJjSE40UzJGVFUwRRAB!2m1!1s0x0:0x0!3m1!1sen",
  },
  {
    text: "Alex and his team were great! We moved from a house with tons of stairs into an apartment. Definitely a lot of work! They were quick, friendly, and took great care of all our stuff! Definitely recommend.",
    name: "Molli O.",
    meta: "Portland, OR",
    source: "yelp",
  },
  {
    text: "We needed to hire movers last minute. Doku and Adilet did great… Great hourly price and I am very pleased that we were able to get next-day help from reaching out initially.",
    name: "Nicole L.",
    meta: "Vancouver, WA",
    source: "yelp",
  },
  {
    text: "Alex, Merazh, Mohammed and Sanzhar were excellent, professional and timely. They took care of our stuff and unloaded where we wanted them. Highly recommend.",
    name: "Ashish A.",
    meta: "Hillsboro, OR",
    source: "yelp",
  },
  {
    text: "Alex and his team is wonderful and did a fantastic job with our move! Very detailed and careful with our items.",
    name: "Emma P.",
    meta: "SW Portland, OR",
    source: "yelp",
  },
  {
    text: "Good service and gave discount on cash. Came with proper tools and appropriate sized team.",
    name: "Vedhas D.",
    meta: "Hillsboro, OR",
    source: "yelp",
  },
  {
    text: "Alex and Nuric - they were on time and very efficient! No complaints! Would definitely recommend.",
    name: "Shawn R.",
    meta: "Beaverton, OR",
    source: "yelp",
  },
  {
    text: "Alex and Kiriill were quick, courteous, and fantastic. Would recommend and would use again.",
    name: "Chloe C.",
    meta: "Canby, OR",
    source: "yelp",
  },
];

export const STEPS = [
  {
    title: "Get your free quote",
    text: "Fill out the form or call us. When you book, you get a written quote with your rate, crew size, minimum time and any fees.",
  },
  {
    title: "Pick your arrival window",
    text: "8-9 AM, 9-10 AM or 2-4 PM. A $50 deposit holds your date. The crew calls about 30 minutes before they arrive.",
  },
  {
    title: "Moving day",
    text: "Furniture is wrapped in blankets and shrink wrap, taken apart where needed and put back together at your new place.",
  },
  {
    title: "Pay for the time worked",
    text: "3-hour minimum, then per 15 minutes, plus $30 gas. Cash Mon-Thu gets the lowest rate.",
  },
] as const;

export const FAQ = [
  {
    q: "How much do movers cost in Portland?",
    a: "Two movers and a truck cost $125/hr paid in cash Mon-Thu, or $135/hr by card. Fri-Sun and month-end dates: $140/hr cash, $150/hr card. There's a 3-hour minimum plus $30 for gas, so the smallest weekday cash move is $405.",
  },
  {
    q: "What if my move takes longer than 3 hours?",
    a: "After the 3-hour minimum, you pay per 15 minutes, not for a full extra hour. The clock runs from loading to the last item unloaded.",
  },
  {
    q: "Can the hourly rate change on moving day?",
    a: "No. The hourly rate agreed when you book stays the same on moving day, as long as the job stays the same. Any extra charges are discussed before you book.",
  },
  {
    q: "Do you charge extra for stairs or furniture assembly?",
    a: "No. Stairs, long carries, and taking furniture apart and putting it back together are included on local hourly moves. Items over 300 lb are $150, and pianos are $200.",
  },
  {
    q: "Do you move between Portland and Vancouver, WA?",
    a: "Yes, we move on both sides of the river.",
  },
  {
    q: "How far in advance should I book?",
    a: "We can take next-day moves when a crew is available. Fri-Sun and month-end dates are billed at the higher rate.",
  },
  {
    q: "Do you do long-distance moves?",
    a: "Yes. Long-distance moves are priced as a flat rate based on distance, with a dedicated truck.",
  },
  {
    q: "Do I need to pay a deposit?",
    a: "Yes, $50 holds your date and crew. You don't pay the full price upfront. If you cancel, the deposit is not refunded. Need a different date? Call us and we'll look at the options.",
  },
  {
    q: "Can you send a COI to my building?",
    a: "Yes. A Certificate of Insurance (COI) for your building is $50.",
  },
  {
    q: "What if something gets damaged?",
    a: "Every move includes basic value protection at $0.60 per pound per item. Full value protection is available through a third party.",
  },
  {
    q: "What are your license numbers?",
    a: "USDOT #4232069 and MC #1637475.",
  },
] as const;

export const AREAS = [
  "Pearl District",
  "Northwest",
  "Downtown",
  "Sellwood",
  "Hawthorne",
  "St. Johns",
  "Beaverton",
  "Milwaukie",
  "Vancouver, WA",
] as const;

/**
 * Home sizes as the visitor sees them, and the size name the CRM knows
 * (MOVE_SIZES of the other site forms). "1 bedroom" has no exact twin in
 * the CRM list, so the visitor's own wording also goes into the lead note.
 */
export const HOME_SIZES = [
  { label: "Room or less", crm: "Room or Less" },
  { label: "Studio", crm: "Studio" },
  { label: "1 bedroom", crm: "Small 1 Bedroom Condo/Aprt.", note: true },
  { label: "2 bedrooms", crm: "2 Bedroom Condo/Aprt." },
  { label: "3 bedrooms", crm: "3 Bedroom Condo/Aprt." },
  { label: "4+ bedrooms", crm: "4 Bedroom Condo/Aprt.", note: true },
  { label: "Office", crm: "Commercial Move" },
] as const;
