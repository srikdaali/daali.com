import type { Metadata } from "next";
import { Suspense } from "react";
import { PageIntro } from "@/components/PageIntro";
import { PersonRow } from "@/components/PersonRow";
import { searchPhone } from "@/lib/data";

export const metadata: Metadata = { title: "Reverse phone lookup" };

type SP = Promise<{ phone?: string }>;

function PhoneForm({ value }: { value?: string }) {
  return (
    <form action="/phone-search" className="dl-hero-search" style={{ gridTemplateColumns: "1fr auto", marginTop: 0, maxWidth: 640 }}>
      <label style={{ borderRight: 0 }}>
        <span>Phone number</span>
        <input name="phone" inputMode="tel" defaultValue={value} placeholder="(310) 555-4521" required />
      </label>
      <button type="submit">Look up</button>
    </form>
  );
}

async function Results({ searchParams }: { searchParams: SP }) {
  const { phone } = await searchParams;
  const results = phone ? searchPhone(phone) : [];
  return (
    <>
      <PhoneForm value={phone} />
      {phone && (
        <section className="dl-sec">
          <div className="dl-sec-head">
            <h2>{results.length ? `Listings for ${phone}` : `No listings found for ${phone}`}</h2>
            <span className="count">{results.length} found</span>
          </div>
          {results.length ? (
            <div className="dl-people">{results.map((p) => <PersonRow key={p.slug} p={p} />)}</div>
          ) : (
            <p className="dl-muted">Enter at least four digits. Unlisted and newly assigned numbers may not appear yet.</p>
          )}
        </section>
      )}
    </>
  );
}

export default function PhoneSearch({ searchParams }: { searchParams: SP }) {
  return (
    <>
      <PageIntro eyebrow="Phone search" title={<>Who called <em>me?</em></>}>
        Enter a phone number to see who it&apos;s listed to, with their city and possible relatives.
      </PageIntro>
      <div className="dl-page">
        <Suspense fallback={<PhoneForm />}>
          <Results searchParams={searchParams} />
        </Suspense>
      </div>
    </>
  );
}
