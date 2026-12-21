// Sample data for the daali prototype. Every person, phone number and record
// below is invented. Swap these helpers for calls to a real data provider later.

export type Person = {
  slug: string;
  firstName: string;
  middleInitial: string;
  lastName: string;
  age: number;
  city: string;
  state: string;
  zip: string;
  phones: string[];
  emails: string[];
  pastAddresses: { street: string; city: string; state: string; years: string }[];
  currentStreet: string;
  relatives: string[];
  associates: string[];
  education: string;
  occupation: string;
  records: { courts: number; liens: number; bankruptcies: number; properties: number };
  birthMonth: number;
};

const FIRST = [
  "Amara", "Benjamin", "Chloe", "Daniel", "Elena", "Farhan", "Grace", "Hiro",
  "Isabel", "Jamal", "Keira", "Lucas", "Maya", "Nikhil", "Olivia", "Priya",
  "Quinn", "Rafael", "Sofia", "Theo", "Uma", "Victor", "Willa", "Yusuf",
  "Zara", "Aiden", "Bianca", "Caleb", "Divya", "Ethan",
];
const LAST = [
  "Alvarez", "Brennan", "Chandra", "Delgado", "Ellison", "Fontaine", "Garcia",
  "Hollis", "Iyer", "Jensen", "Kowalski", "Lindqvist", "Moreno", "Nakamura",
  "Okafor", "Patel", "Quintero", "Reddy", "Sullivan", "Thornton", "Underwood",
  "Valdez", "Whitaker", "Xu", "Young", "Zimmerman", "Smith", "Washington",
  "Rao", "Kim",
];
const PLACES: [string, string, string][] = [
  ["Austin", "TX", "78704"], ["Denver", "CO", "80205"], ["Portland", "OR", "97214"],
  ["Raleigh", "NC", "27601"], ["Columbus", "OH", "43215"], ["San Diego", "CA", "92104"],
  ["Madison", "WI", "53703"], ["Tampa", "FL", "33602"], ["Boise", "ID", "83702"],
  ["Pittsburgh", "PA", "15213"], ["Phoenix", "AZ", "85004"], ["Seattle", "WA", "98103"],
  ["Nashville", "TN", "37203"], ["Sacramento", "CA", "95814"], ["Brooklyn", "NY", "11215"],
];
const STREETS = [
  "Maple Ave", "Cedar Ln", "Harbor St", "Willow Dr", "Juniper Ct", "Orchard Rd",
  "Lakeview Blvd", "Sunset Ter", "Birch Way", "Magnolia St", "Ridge Rd", "Elm St",
];
const JOBS = [
  "Registered Nurse", "Software Engineer", "High School Teacher", "Electrician",
  "Graphic Designer", "Accountant", "Restaurant Manager", "Civil Engineer",
  "Pharmacist", "Real Estate Agent", "Physical Therapist", "Small Business Owner",
];
const SCHOOLS = [
  "State University", "Community College", "Lakeside High School",
  "Polytechnic Institute", "Riverside University", "Northgate High School",
];

// Small deterministic generator so builds are stable.
function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 2 ** 32;
  };
}

function slugify(s: string) {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}

function makePeople(): Person[] {
  const r = rng(20261221);
  const pick = <T,>(a: T[]) => a[Math.floor(r() * a.length)];
  const phone = () =>
    `(${200 + Math.floor(r() * 700)}) 555-${String(Math.floor(r() * 10000)).padStart(4, "0")}`;
  const people: Person[] = [];
  for (let i = 0; i < 60; i++) {
    const firstName = FIRST[i % FIRST.length];
    const lastName = LAST[(i * 7) % LAST.length];
    const middleInitial = String.fromCharCode(65 + Math.floor(r() * 26));
    const [city, state, zip] = pick(PLACES);
    const past = Array.from({ length: 1 + Math.floor(r() * 3) }, (_, k) => {
      const [c, st] = pick(PLACES);
      const end = 2024 - k * 4;
      return {
        street: `${100 + Math.floor(r() * 8900)} ${pick(STREETS)}`,
        city: c,
        state: st,
        years: `${end - 3 - Math.floor(r() * 3)}–${end}`,
      };
    });
    const relatives = Array.from(
      { length: 2 + Math.floor(r() * 3) },
      () => `${pick(FIRST)} ${r() > 0.4 ? lastName : pick(LAST)}`,
    );
    const associates = Array.from({ length: 2 + Math.floor(r() * 2) }, () => `${pick(FIRST)} ${pick(LAST)}`);
    const name = `${firstName} ${middleInitial} ${lastName}`;
    people.push({
      slug: `${slugify(name)}-${city.toLowerCase().replace(/\s+/g, "-")}-${state.toLowerCase()}-${i + 1}`,
      firstName,
      middleInitial,
      lastName,
      age: 24 + Math.floor(r() * 55),
      city,
      state,
      zip,
      currentStreet: `${100 + Math.floor(r() * 8900)} ${pick(STREETS)}`,
      phones: Array.from({ length: 1 + Math.floor(r() * 2) }, phone),
      emails: [`${firstName[0].toLowerCase()}${lastName.toLowerCase()}@example.com`],
      pastAddresses: past,
      relatives: [...new Set(relatives)],
      associates: [...new Set(associates)],
      education: pick(SCHOOLS),
      occupation: pick(JOBS),
      records: {
        courts: Math.floor(r() * 3),
        liens: Math.floor(r() * 2),
        bankruptcies: r() > 0.85 ? 1 : 0,
        properties: Math.floor(r() * 3),
      },
      birthMonth: Math.floor(r() * 12),
    });
  }
  return people;
}

export const people: Person[] = makePeople();

export const fullName = (p: Person) => `${p.firstName} ${p.middleInitial}. ${p.lastName}`;

export function getPerson(slug: string) {
  return people.find((p) => p.slug === slug);
}

export function searchPeople(q: { firstName?: string; lastName?: string; location?: string }) {
  const f = q.firstName?.trim().toLowerCase() ?? "";
  const l = q.lastName?.trim().toLowerCase() ?? "";
  const loc = q.location?.trim().toLowerCase() ?? "";
  return people.filter((p) => {
    if (f && !p.firstName.toLowerCase().startsWith(f)) return false;
    if (l && !p.lastName.toLowerCase().startsWith(l)) return false;
    if (loc) {
      const hay = `${p.city}, ${p.state} ${stateName(p.state)} ${p.zip}`.toLowerCase();
      if (!hay.includes(loc)) return false;
    }
    return true;
  });
}

export function searchPhone(raw: string) {
  const digits = raw.replace(/\D/g, "");
  if (digits.length < 4) return [];
  return people.filter((p) => p.phones.some((ph) => ph.replace(/\D/g, "").includes(digits)));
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

export const ZODIAC = [
  "Capricorn", "Aquarius", "Pisces", "Aries", "Taurus", "Gemini",
  "Cancer", "Leo", "Virgo", "Libra", "Scorpio", "Sagittarius",
];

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
    id: "monthly",
    name: "Monthly",
    price: "$19.95",
    period: "per month",
    note: "Cancel anytime",
    features: ["Unlimited people & phone searches", "Full profiles & address history", "Who's Searching for You alerts"],
  },
  {
    id: "quarterly",
    name: "Quarterly",
    price: "$14.95",
    period: "per month, billed every 3 months",
    note: "Most popular",
    features: ["Everything in Monthly", "Your Background Report", "Connections: family, neighbors, classmates"],
    featured: true,
  },
  {
    id: "annual",
    name: "Annual",
    price: "$9.95",
    period: "per month, billed yearly",
    note: "Best value",
    features: ["Everything in Quarterly", "Weekly horoscopes", "Priority support"],
  },
];

// Members area sample activity for the demo account.
export const demoMember = {
  firstName: "Jordan",
  lastName: "Rivera",
  city: "Austin",
  state: "TX",
  zip: "78704",
  plan: "Quarterly",
  renews: "2027-03-14",
  searchHistory: [
    { firstName: "Maya", lastName: "Moreno", location: "Texas", date: "2026-12-18" },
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
