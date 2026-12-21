import type { Metadata } from "next";
import { OptOutForm } from "@/components/OptOutForm";
import { PageIntro } from "@/components/PageIntro";

export const metadata: Metadata = { title: "Do Not Sell My Personal Information" };

export default function PrivacyRequest() {
  return (
    <>
      <PageIntro eyebrow="Privacy request" title={<>Do not sell or share my <em>personal information.</em></>}>
        Tell us who you are and what you&apos;d like us to do. We&apos;ll confirm by email.
      </PageIntro>
      <div className="dl-page narrow"><OptOutForm /></div>
    </>
  );
}
