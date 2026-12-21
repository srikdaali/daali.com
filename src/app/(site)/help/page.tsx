import type { Metadata } from "next";
import Link from "next/link";
import { PageIntro } from "@/components/PageIntro";
import { faqs } from "@/lib/data";

export const metadata: Metadata = { title: "FAQs" };

export default function Help() {
  return (
    <>
      <PageIntro eyebrow="Help" title="Frequently asked questions" />
      <div className="mx-auto max-w-3xl space-y-3 px-5 py-12">
        {faqs.map((f) => (
          <details key={f.q} className="card group p-0">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-5 font-semibold">
              {f.q}
              <span className="text-xl text-iris transition group-open:rotate-45">+</span>
            </summary>
            <p className="px-5 pb-5 text-muted">{f.a}</p>
          </details>
        ))}
        <p className="pt-6 text-center text-muted">
          Still stuck? <Link href="/contact-us" className="font-semibold text-iris">Contact us</Link>
        </p>
      </div>
    </>
  );
}
