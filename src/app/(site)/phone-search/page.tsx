import type { Metadata } from "next";
import { Suspense } from "react";
import { PageIntro } from "@/components/PageIntro";
import { PersonCard } from "@/components/PersonCard";
import { searchPhone } from "@/lib/data";

export const metadata: Metadata = { title: "Reverse phone lookup" };

type SP = Promise<{ phone?: string }>;

export default function PhoneSearch({ searchParams }: { searchParams: SP }) {
  return (
    <>
      <PageIntro eyebrow="Reverse phone lookup" title="Put a name to an unknown number.">
        Enter a phone number to see who it&apos;s listed to, along with their city and possible relatives.
      </PageIntro>
      <div className="mx-auto max-w-3xl px-5 py-10">
        <Suspense fallback={<PhoneForm />}>
          <PhoneResults searchParams={searchParams} />
        </Suspense>
      </div>
    </>
  );
}

function PhoneForm({ value }: { value?: string }) {
  return (
    <form action="/phone-search" className="card flex flex-col gap-3 p-4 sm:flex-row">
      <label htmlFor="phone" className="sr-only">Phone number</label>
      <input id="phone" name="phone" inputMode="tel" defaultValue={value} placeholder="(555) 555-0123" className="field text-lg" required />
      <button className="btn-primary shrink-0 px-8">Look up</button>
    </form>
  );
}

async function PhoneResults({ searchParams }: { searchParams: SP }) {
  const { phone } = await searchParams;
  const results = phone ? searchPhone(phone) : [];
  return (
    <>
      <PhoneForm value={phone} />
      {phone && (
        <div className="mt-8 space-y-4">
          <h2 className="font-display text-2xl">
            {results.length ? `${results.length} listing${results.length > 1 ? "s" : ""} for ${phone}` : `No listings found for ${phone}`}
          </h2>
          {results.map((p) => <PersonCard key={p.slug} p={p} />)}
          {!results.length && (
            <p className="text-muted">Enter at least four digits. Unlisted and newly assigned numbers may not appear yet.</p>
          )}
        </div>
      )}
    </>
  );
}
