import type { Metadata } from "next";
import { OptOutForm } from "@/components/OptOutForm";
import { PageIntro } from "@/components/PageIntro";

export const metadata: Metadata = { title: "Do Not Sell or Share My Info" };

export default function PrivacyRequest() {
  return (
    <>
      <PageIntro eyebrow="Privacy request" title="Do not sell or share my personal information.">
        Tell us who you are and what you&apos;d like us to do. We&apos;ll confirm by email.
      </PageIntro>
      <div className="mx-auto max-w-2xl px-5 py-12"><OptOutForm /></div>
    </>
  );
}
