import type { Metadata } from "next";
import { LegalPage } from "@/components/LegalPage";

export const metadata: Metadata = { title: "Terms of Service" };

export default function Terms() {
  return (
    <LegalPage title="Terms of Service" sections={[
      ["Using daali", "By creating an account or searching on daali you agree to these terms. You must be 18 or older."],
      ["Permitted use", "daali is for personal, informational use only. You may not use it to harass, stalk or harm anyone."],
      ["Not a consumer reporting agency", "daali is not a consumer reporting agency under the FCRA. Do not use it for employment, housing, credit, insurance or other FCRA purposes."],
      ["Accuracy", "Information comes from public and third-party sources and may be incomplete or out of date. It is provided as is."],
      ["Membership and billing", "Memberships renew automatically until cancelled. You can cancel at any time from your account."],
    ]} />
  );
}
