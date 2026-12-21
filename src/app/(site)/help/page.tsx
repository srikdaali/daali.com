import type { Metadata } from "next";
import Link from "next/link";
import { PageIntro } from "@/components/PageIntro";
import { faqs } from "@/lib/data";

export const metadata: Metadata = { title: "FAQs" };

export default function Help() {
  return (
    <>
      <PageIntro eyebrow="Help" title="Frequently asked questions" />
      <div className="dl-page narrow">
        <div className="dl-faq">
          {faqs.map((f) => (
            <details key={f.q}>
              <summary>{f.q}</summary>
              <p>{f.a}</p>
            </details>
          ))}
        </div>
        <p className="dl-muted" style={{ marginTop: 32 }}>
          Still stuck? <Link href="/contact-us" className="dl-link">Contact us</Link>
        </p>
      </div>
    </>
  );
}
