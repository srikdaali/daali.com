// Generates the invented sample people in data/people.json.
// Run: npx tsx scripts/generate-sample-people.ts
// Every person, phone number, email and address it writes is made up.
import { writeFileSync } from "node:fs";
import type { Address, Email, Person as FullPerson, Phone, Relative } from "../src/lib/data";
type Person = Omit<FullPerson, "adl">;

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

writeFileSync(new URL("../data/people.json", import.meta.url), JSON.stringify(makePeople().map((p, i) => ({ adl: 1000000001 + i, ...p })), null, 2) + "\n");
console.log("Wrote data/people.json");
