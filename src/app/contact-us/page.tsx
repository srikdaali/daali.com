import type { Metadata } from "next";
import { ContactForm } from "@/components/ContactForm";
import { PageIntro } from "@/components/PageIntro";

export const metadata: Metadata = { title: "Contact us" };

export default function Contact() {
  return (
    <>
      <PageIntro eyebrow="Contact" title="We're here to help.">Questions about your membership or a listing? Send us a note.</PageIntro>
      <div className="mx-auto max-w-2xl px-5 py-12"><ContactForm /></div>
    </>
  );
}
