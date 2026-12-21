// Sample data for the daali prototype. Every person, phone number, email and
// record below is invented. Swap these helpers for a real data provider later.

export type Phone = { number: string; type: "Mobile" | "Landline" | "VoIP"; carrier: string; status: "verified" | "new" | null; lastSeen: string };
export type Email = { address: string; type: "Personal" | "Work"; status: "verified" | null; lastSeen: string };
export type Address = { period: string; street: string; city: string; state: string; zip: string; type: "House" | "Apartment" | "Condo"; current: boolean };
export type Relative = { name: string; ageBand: string; match: "Probable" | "Possible"; basis: string };

export type Person = {
  slug: string;
  firstName: string;
  middleInitial: string;
  lastName: string;
  aka: string[];
  age: number;
  city: string;
  state: string;
  zip: string;
  phones: Phone[];
  emails: Email[];
  addresses: Address[]; // newest first, first one is current
  relatives: Relative[];
  school: { name: string; city: string; state: string; year: number };
  occupation: string;
  recordsUpdated: string; // ISO date
  backgroundReports: number;
  personalDetails: number;
};

const FIRST = [
  "Michael", "Sarah", "David", "Emily", "Robert", "Jennifer", "James", "Maria",
  "Daniel", "Olivia", "Anthony", "Priya", "Kevin", "Grace", "Marcus", "Hannah",
  "Luis", "Natalie", "Samuel", "Aisha", "Thomas", "Chloe", "Andre", "Megan",
  "Victor", "Lauren", "Brian", "Sofia", "Eric", "Rachel",
];
const LAST = [
  "Williams", "Jones", "Chen", "Rodriguez", "Kim", "Brown", "Smith", "Garcia",
  "Johnson", "Patel", "Nguyen", "Miller", "Davis", "Martinez", "Washington",
  "Lopez", "Anderson", "Taylor", "Thomas", "Moore", "Jackson", "Lee", "Harris",
  "Clark", "Lewis", "Walker", "Young", "Allen", "Wright", "Scott", "Baker",
  "Evans", "Fitzgerald", "Ortiz", "Quinn", "Reyes", "Ueda", "Vance", "Xiong",
  "Zimmerman", "Iyer", "Hughes", "Owens", "Kowalski",
];
const NICK: Record<string, string[]> = {
  Michael: ["Mike", "Mikey"], Robert: ["Bob", "Rob"], Jennifer: ["Jen", "Jenny"], James: ["Jim", "Jamie"],
  Daniel: ["Dan", "Danny"], David: ["Dave"], Anthony: ["Tony"], Samuel: ["Sam"], Thomas: ["Tom"],
  Sarah: ["Sally"], Natalie: ["Nat"], Victor: ["Vic"], Megan: ["Meg"], Rachel: ["Rae"], Emily: ["Em"],
};
const PLACES: [string, string, string, string][] = [
  ["Los Angeles", "CA", "90021", "213"], ["Santa Monica", "CA", "90405", "310"], ["San Diego", "CA", "92104", "619"],
  ["New York", "NY", "10118", "212"], ["Brooklyn", "NY", "11211", "718"], ["Chicago", "IL", "60601", "312"],
  ["Austin", "TX", "78704", "512"], ["Houston", "TX", "77002", "713"], ["Denver", "CO", "80205", "303"],
  ["Miami", "FL", "33130", "305"], ["Tampa", "FL", "33602", "813"], ["Phoenix", "AZ", "85004", "602"],
  ["Atlanta", "GA", "30303", "404"], ["Seattle", "WA", "98103", "206"], ["Portland", "OR", "97214", "503"],
  ["Boston", "MA", "02116", "617"], ["Nashville", "TN", "37203", "615"], ["Columbus", "OH", "43215", "614"],
];
const STREETS = [
  "Wright St", "Overland Ave", "Pico Blvd", "Sepulveda Blvd", "6th St", "Bedford Ave", "Wacker Dr",
  "Wilshire Blvd", "Maple Ave", "Cedar Ln", "Harbor St", "Willow Dr", "Orchard Rd", "Lakeview Blvd",
  "Sunset Ter", "Magnolia St", "Ridge Rd", "Elm St", "Congress Ave", "Peachtree St",
];
const CARRIERS = ["Verizon", "T-Mobile", "AT&T", "US Cellular", "Google Fi"];
const DOMAINS = ["gmail.com", "outlook.com", "yahoo.com", "icloud.com", "proton.me"];
const JOBS = [
  "Registered Nurse", "Software Engineer", "High School Teacher", "Electrician", "Graphic Designer",
  "Accountant", "Restaurant Manager", "Civil Engineer", "Pharmacist", "Real Estate Agent",
];
const SCHOOL_SUFFIX = ["Senior High School", "High School", "Academy", "Preparatory School"];
const SCHOOL_PREFIX = ["Fairfax", "Lincoln", "Roosevelt", "Westview", "Riverside", "Northgate", "Lakeside", "Jefferson"];

function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 2 ** 32;
  };
}
const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

// Hand-made showcase record that mirrors the design templates.
const michael: Person = {
  slug: "michael-j-williams-los-angeles-ca",
  firstName: "Michael",
  middleInitial: "J",
  lastName: "Williams",
  aka: ["Mike Williams", "Mikey Williams"],
  age: 47,
  city: "Los Angeles",
  state: "CA",
  zip: "90021",
  phones: [
    { number: "(310) 555-4521", type: "Mobile", carrier: "Verizon", status: "verified", lastSeen: "Aug 2026" },
    { number: "(310) 555-8832", type: "Mobile", carrier: "T-Mobile", status: "new", lastSeen: "Mar 2025" },
    { number: "(213) 555-1077", type: "Landline", carrier: "AT&T", status: null, lastSeen: "2021" },
  ],
  emails: [
    { address: "michael.williams94@example.com", type: "Personal", status: "verified", lastSeen: "Sep 2026" },
    { address: "mwilliams@example.net", type: "Personal", status: null, lastSeen: "2023" },
    { address: "mike.w.official@example.org", type: "Personal", status: null, lastSeen: "2019" },
  ],
  addresses: [
    { period: "2019–present", street: "1223 Wright St", city: "Century City", state: "CA", zip: "90021", type: "House", current: true },
    { period: "2015–2019", street: "4471 Overland Ave", city: "Culver City", state: "CA", zip: "90230", type: "Apartment", current: false },
    { period: "2012–2015", street: "892 Pico Blvd", city: "Santa Monica", state: "CA", zip: "90405", type: "Apartment", current: false },
    { period: "2009–2012", street: "3305 Sepulveda Blvd", city: "Los Angeles", state: "CA", zip: "90034", type: "House", current: false },
    { period: "2005–2009", street: "1150 6th St", city: "Manhattan Beach", state: "CA", zip: "90266", type: "Apartment", current: false },
  ],
  relatives: [
    { name: "David Williams", ageBand: "50s", match: "Probable", basis: "Same last name · cross-referenced at the Century City address." },
    { name: "Sheryl Williams", ageBand: "40s", match: "Probable", basis: "Same last name · cross-referenced at the Culver City address, 2015–2019." },
    { name: "Delight Fitzgerald", ageBand: "30s", match: "Possible", basis: "Different last name · cross-referenced through a shared previous address." },
  ],
  school: { name: "Fairfax Senior High School", city: "Los Angeles", state: "CA", year: 1997 },
  occupation: "Civil Engineer",
  recordsUpdated: "2026-09-24",
  backgroundReports: 3,
  personalDetails: 1,
};

function makePeople(): Person[] {
  const r = rng(20261221);
  const pick = <T,>(a: readonly T[]) => a[Math.floor(r() * a.length)];
  const people: Person[] = [michael];
  for (let i = 0; i < 140; i++) {
    const firstName = FIRST[(i * 7) % FIRST.length];
    const lastName = LAST[i % LAST.length];
    const middleInitial = String.fromCharCode(65 + Math.floor(r() * 26));
    const [city, state, zip, area] = pick(PLACES);
    const age = 22 + Math.floor(r() * 60);
    const nAddr = 2 + Math.floor(r() * 4);
    let end = 2026;
    const addresses: Address[] = [];
    for (let k = 0; k < nAddr; k++) {
      const start = end - 2 - Math.floor(r() * 5);
      const [c, st, z] = k === 0 ? [city, state, zip] : pick(PLACES);
      addresses.push({
        period: k === 0 ? `${start}–present` : `${start}–${end}`,
        street: `${100 + Math.floor(r() * 8900)} ${pick(STREETS)}`,
        city: c, state: st, zip: z,
        type: pick(["House", "Apartment", "Condo"] as const),
        current: k === 0,
      });
      end = start;
    }
    const phones: Phone[] = Array.from({ length: 1 + Math.floor(r() * 3) }, (_, k) => ({
      number: `(${k === 0 ? area : pick(PLACES)[3]}) 555-${String(Math.floor(r() * 10000)).padStart(4, "0")}`,
      type: k === 2 ? "Landline" : pick(["Mobile", "Mobile", "VoIP"] as const),
      carrier: pick(CARRIERS),
      status: k === 0 ? "verified" : r() > 0.6 ? "new" : null,
      lastSeen: k === 0 ? `${pick(MONTHS)} 2026` : String(2026 - k * 2 - Math.floor(r() * 2)),
    }));
    const emails: Email[] = Array.from({ length: 1 + Math.floor(r() * 3) }, (_, k) => ({
      address: `${[firstName.toLowerCase() + "." + lastName.toLowerCase(), firstName[0].toLowerCase() + lastName.toLowerCase(), firstName.toLowerCase() + (60 + Math.floor(r() * 40))][k]}@${pick(DOMAINS).replace(/\..*/, "")}.example`,
      type: k === 1 && r() > 0.5 ? "Work" : "Personal",
      status: k === 0 ? "verified" : null,
      lastSeen: k === 0 ? `${pick(MONTHS)} 2026` : String(2025 - k * 2),
    }));
    const relatives: Relative[] = Array.from({ length: 1 + Math.floor(r() * 3) }, (_, k) => {
      const same = r() > 0.35;
      const rel = `${pick(FIRST)} ${same ? lastName : pick(LAST)}`;
      const a = addresses[Math.min(k, addresses.length - 1)];
      return {
        name: rel,
        ageBand: `${Math.max(20, Math.floor((age + (r() * 30 - 15)) / 10) * 10)}s`,
        match: same ? "Probable" : "Possible",
        basis: same
          ? `Same last name · cross-referenced at the ${a.city} address.`
          : `Different last name · cross-referenced through a shared previous address.`,
      };
    });
    const name = `${firstName} ${middleInitial} ${lastName}`;
    const nick = NICK[firstName];
    people.push({
      slug: `${slugify(name)}-${slugify(city)}-${state.toLowerCase()}-${i + 1}`,
      firstName, middleInitial, lastName,
      aka: nick && r() > 0.3 ? nick.slice(0, 2).map((n) => `${n} ${lastName}`) : [],
      age, city, state, zip,
      phones, emails, addresses,
      relatives: relatives.filter((x, idx, arr) => arr.findIndex((y) => y.name === x.name) === idx),
      school: {
        name: `${pick(SCHOOL_PREFIX)} ${pick(SCHOOL_SUFFIX)}`,
        city: addresses[addresses.length - 1].city,
        state: addresses[addresses.length - 1].state,
        year: 2026 - age + 18,
      },
      occupation: pick(JOBS),
      recordsUpdated: `2026-${String(1 + Math.floor(r() * 11)).padStart(2, "0")}-${String(1 + Math.floor(r() * 27)).padStart(2, "0")}`,
      backgroundReports: Math.floor(r() * 4),
      personalDetails: 1 + Math.floor(r() * 8),
    });
  }
  return people;
}

export const people: Person[] = makePeople();

export const fullName = (p: Pick<Person, "firstName" | "lastName">) => `${p.firstName} ${p.lastName}`;
export const location = (p: Pick<Person, "city" | "state">) => `${p.city}, ${p.state}`;
export const dataPoints = (p: Person) => p.phones.length + p.emails.length + p.addresses.length + p.relatives.length + 1;
export const detailCount = (p: Person) => dataPoints(p) + p.backgroundReports;

export function getPerson(slug: string) {
  return people.find((p) => p.slug === slug);
}

/** Find the most likely profile for a name shown in a relatives list. */
export function findByName(name: string) {
  const [f, ...rest] = name.split(" ");
  const l = rest.join(" ");
  return people.find((p) => p.firstName === f && p.lastName === l);
}

export type Query = { firstName?: string; lastName?: string; location?: string; state?: string; ageMin?: number; ageMax?: number };

export function searchPeople(q: Query) {
  const f = q.firstName?.trim().toLowerCase() ?? "";
  const l = q.lastName?.trim().toLowerCase() ?? "";
  const loc = q.location?.trim().toLowerCase() ?? "";
  return people.filter((p) => {
    if (f && !p.firstName.toLowerCase().includes(f) && !p.aka.some((a) => a.toLowerCase().startsWith(f))) return false;
    if (l && !p.lastName.toLowerCase().includes(l)) return false;
    if (q.state && p.state !== q.state) return false;
    if (!q.state && loc) {
      const hay = `${p.city}, ${p.state} ${stateName(p.state)} ${p.zip}`.toLowerCase();
      const ok = loc.split(/,\s*/).every((part) => hay.includes(part));
      if (!ok) return false;
    }
    if (q.ageMin != null && p.age < q.ageMin) return false;
    if (q.ageMax != null && q.ageMax < 100 && p.age > q.ageMax) return false;
    return true;
  });
}

export function searchPhone(raw: string) {
  const digits = raw.replace(/\D/g, "");
  if (digits.length < 4) return [];
  return people.filter((p) => p.phones.some((ph) => ph.number.replace(/\D/g, "").includes(digits)));
}

export const LETTERS = "abcdefghijklmnopqrstuvwxyz".split("");

export function peopleByLetter(letter: string) {
  return people
    .filter((p) => p.lastName.toLowerCase().startsWith(letter))
    .sort((a, b) => a.lastName.localeCompare(b.lastName) || a.firstName.localeCompare(b.firstName));
}

export function surnamesByLetter(letter: string) {
  const counts = new Map<string, number>();
  for (const p of peopleByLetter(letter)) counts.set(p.lastName, (counts.get(p.lastName) ?? 0) + 1);
  return [...counts.entries()];
}

export const CITY_LIST = [...new Set(people.map((p) => location(p)))].sort();
export const LAST_NAMES = [...new Set(people.map((p) => p.lastName))].sort();

export const STATES: Record<string, string> = {
  AL: "Alabama", AK: "Alaska", AZ: "Arizona", AR: "Arkansas", CA: "California",
  CO: "Colorado", CT: "Connecticut", DC: "District of Columbia", DE: "Delaware",
  FL: "Florida", GA: "Georgia", HI: "Hawaii", ID: "Idaho", IL: "Illinois",
  IN: "Indiana", IA: "Iowa", KS: "Kansas", KY: "Kentucky", LA: "Louisiana",
  ME: "Maine", MD: "Maryland", MA: "Massachusetts", MI: "Michigan", MN: "Minnesota",
  MS: "Mississippi", MO: "Missouri", MT: "Montana", NE: "Nebraska", NV: "Nevada",
  NH: "New Hampshire", NJ: "New Jersey", NM: "New Mexico", NY: "New York",
  NC: "North Carolina", ND: "North Dakota", OH: "Ohio", OK: "Oklahoma", OR: "Oregon",
  PA: "Pennsylvania", RI: "Rhode Island", SC: "South Carolina", SD: "South Dakota",
  TN: "Tennessee", TX: "Texas", UT: "Utah", VT: "Vermont", VA: "Virginia",
  WA: "Washington", WV: "West Virginia", WI: "Wisconsin", WY: "Wyoming",
};
export const stateName = (abbr: string) => STATES[abbr] ?? abbr;

export function formatDate(d: string, opts: Intl.DateTimeFormatOptions = { month: "short", day: "numeric", year: "numeric" }) {
  return new Date(d + "T12:00:00Z").toLocaleDateString("en-US", { timeZone: "UTC", ...opts });
}

// ---------------------------------------------------------------- blog


export type Post = {
  slug: string;
  title: string;
  excerpt: string;
  date: string;
  readMinutes: number;
  tone: "indigo" | "marigold" | "sage";
  body: string[];
};

export const posts: Post[] = [
  {
    slug: "finding-an-old-friend",
    title: "Finding an old friend after years apart",
    excerpt:
      "A practical, low-pressure way to look up someone you lost touch with, and how to reach out once you find them.",
    date: "2026-12-10",
    readMinutes: 5,
    tone: "marigold",
    body: [
      "Most people we lose touch with did not disappear. They moved, changed numbers, or changed their last name, and the trail simply went quiet.",
      "Start with what you are sure of: their full name, a rough age, and the last city you knew them in. A search with all three narrows results quickly.",
      "If the first search is too broad, add a middle initial or try the state rather than the city. People move within a region far more often than across the country.",
      "Once you find a likely match, check the list of relatives and past addresses. A familiar sibling's name or an old street is usually the confirmation you need.",
      "When you reach out, keep it short and warm. Say how you know them and leave the door open. A note that asks nothing back is the easiest one to answer.",
    ],
  },
  {
    slug: "reading-a-public-records-report",
    title: "How to read a public records report",
    excerpt:
      "What each section of a daali report means, where the information comes from, and what it can and cannot tell you.",
    date: "2026-11-28",
    readMinutes: 6,
    tone: "indigo",
    body: [
      "A daali report gathers information that is already public, such as address history, phone listings, and court filings, and puts it in one place.",
      "Address history is listed newest first. Overlapping dates usually mean a second home or a slow move, not an error.",
      "Court and lien records show that a filing exists. They do not show the outcome on their own, so always check the court's own site before drawing conclusions.",
      "Public records can be out of date or matched to the wrong person with a similar name. Treat a report as a starting point, not a final answer.",
      "daali is not a consumer reporting agency. Reports may not be used for hiring, tenant screening, credit, insurance, or any purpose covered by the FCRA.",
    ],
  },
  {
    slug: "protecting-your-own-listing",
    title: "Taking control of your own listing",
    excerpt:
      "See what is public about you, correct mistakes, and opt out of search results in a few minutes.",
    date: "2026-11-14",
    readMinutes: 4,
    tone: "sage",
    body: [
      "It is worth knowing what someone else would see if they searched for you. Start by verifying your own profile from the member dashboard.",
      "If something is wrong, such as an old address listed as current, you can flag it for correction from your profile.",
      "If you would rather not appear at all, use the Do Not Sell My Info page to request removal. We confirm by email and process requests within a few business days.",
      "Opting out of daali does not remove the underlying public records, which stay with the courts and agencies that hold them.",
    ],
  },
  {
    slug: "planning-a-reunion",
    title: "Planning a class reunion without the spreadsheet headache",
    excerpt:
      "Use the Connections tools to find classmates, confirm addresses, and build an invite list that actually reaches people.",
    date: "2026-10-30",
    readMinutes: 5,
    tone: "marigold",
    body: [
      "The hardest part of a reunion is not the venue. It is finding everyone. Begin with the yearbook list and search each name with your school's city.",
      "Save matches to your Connections list as you go, so you can come back to the ones that need a second look.",
      "Send invitations by mail when you can. A physical card still gets opened more often than an email from an unknown address.",
    ],
  },
];

export const getPost = (slug: string) => posts.find((p) => p.slug === slug);

// ---------------------------------------------------------------- help

export const faqs: { q: string; a: string }[] = [
  {
    q: "What is daali?",
    a: "daali is a people search service. It brings together publicly available information, such as addresses, phone listings and court filings, so you can reconnect with people and understand your own public footprint.",
  },
  {
    q: "Where does the information come from?",
    a: "From public sources and licensed third-party data providers, including property, court and directory records. We do not create records ourselves, and we cannot guarantee every record is current or complete.",
  },
  {
    q: "Can I use daali to screen a tenant or job applicant?",
    a: "No. daali is not a consumer reporting agency under the Fair Credit Reporting Act. You may not use it for employment, housing, credit, insurance or any other FCRA-covered purpose.",
  },
  {
    q: "What does a membership include?",
    a: "Unlimited name and phone searches, full profile pages, your own Background Report, Who's Searching for You alerts, Connections and weekly horoscopes.",
  },
  {
    q: "How do I remove my information?",
    a: "Visit Do Not Sell My Info, find your listing, and submit a removal request. We confirm by email and complete most requests within five business days.",
  },
  {
    q: "How do I cancel my membership?",
    a: "Go to Manage Membership in your account and choose Cancel. You keep access until the end of the current billing period.",
  },
];

export const plans = [
  {
    id: "unlimited",
    name: "Daali Unlimited",
    blurb: "Unlimited files · cancel anytime",
    price: "$4.95",
    suffix: "/mo",
    total: "$4.95/mo",
    badge: "Best value",
    cta: "Welcome to Daali Unlimited.",
  },
  {
    id: "single",
    name: "Complete Contact File",
    blurb: "This file only · one-time payment",
    price: "$9.95",
    suffix: "",
    total: "$9.95",
    badge: "",
    cta: "Your contact file is unlocked.",
  },
] as const;

// Members area sample activity for the demo account.
export const demoMember = {
  firstName: "Alex",
  lastName: "Rivera",
  city: "Austin",
  state: "TX",
  zip: "78704",
  plan: "Daali Unlimited",
  renews: "2027-03-14",
  searchHistory: [
    { firstName: "Michael", lastName: "Williams", location: "Los Angeles, CA", date: "2026-12-18" },
    { firstName: "Theo", lastName: "Sullivan", location: "", date: "2026-12-11" },
    { firstName: "Priya", lastName: "Patel", location: "CA", date: "2026-12-03" },
    { firstName: "Lucas", lastName: "Garcia", location: "Denver", date: "2026-11-27" },
  ],
  searchedBy: [
    { who: "Someone in Austin, TX", when: "2 days ago", reason: "Searched your full name" },
    { who: "Someone in Denver, CO", when: "1 week ago", reason: "Viewed your profile" },
    { who: "Someone in Brooklyn, NY", when: "3 weeks ago", reason: "Searched your phone number" },
  ],
};
