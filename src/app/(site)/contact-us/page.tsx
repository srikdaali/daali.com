import type { Metadata } from "next";
import { ContactForm } from "@/components/ContactForm";
import { PageIntro } from "@/components/PageIntro";

export const metadata: Metadata = { title: "Contact us" };

export default function Contact() {
  return (
    <>
      <PageIntro eyebrow="Contact" title={<>We&apos;re here to <em>help.</em></>}>
        Questions about your membership or a listing? Send us a note.
      </PageIntro>
      <div className="dl-page narrow"><ContactForm /></div>
    </>
  );
}
