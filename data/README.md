# Flat data files

The site reads people records from `people.json` at build time (`src/lib/data.ts`).
**Everything in it today is invented sample data**, written by
`scripts/generate-sample-people.ts` (`npx tsx scripts/generate-sample-people.ts`).

To use real data, replace `people.json` with an export from your own database or
licensed data provider in the same shape, then rebuild. Do not commit real
people's records to a public or shared repository.

## `people.json`

An array of people. Fields (see the `Person` type in `src/lib/data.ts`):

| Field | Type | Notes |
| --- | --- | --- |
| `adl` | number | Unique record id, used by the database tables (`searches`, `profile_views`, `report_pulls`) |
| `slug` | string | Unique, URL-safe, e.g. `michael-j-williams-los-angeles-ca` |
| `firstName`, `middleInitial`, `lastName` | string | |
| `aka` | string[] | Other names |
| `age` | number | |
| `city`, `state`, `zip` | string | Current location, `state` is the 2-letter code |
| `phones` | `{ number, type: "Mobile"\|"Landline"\|"VoIP", carrier, status: "verified"\|"new"\|null, lastSeen }[]` | |
| `emails` | `{ address, type: "Personal"\|"Work", status: "verified"\|null, lastSeen }[]` | |
| `addresses` | `{ period, street, city, state, zip, type: "House"\|"Apartment"\|"Condo", current }[]` | Newest first |
| `relatives` | `{ name, ageBand, match: "Probable"\|"Possible", basis }[]` | |
| `school` | `{ name, city, state, year }` | |
| `occupation` | string | |
| `recordsUpdated` | string | ISO date |
| `backgroundReports`, `personalDetails` | number | Counts shown on the file |
