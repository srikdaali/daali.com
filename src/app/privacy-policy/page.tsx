import type { Metadata } from "next";
import { LegalPage } from "@/components/LegalPage";

export const metadata: Metadata = { title: "Privacy Policy" };

export default function Privacy() {
  return (
    <LegalPage title="Privacy Policy" sections={[
      ["What we collect", "Account details you give us, your searches, and basic device and usage information."],
      ["How we use it", "To run the service, keep your account secure, and improve search results. We do not sell your account data."],
      ["Public record data", "Profiles are built from public and licensed sources. You can ask us to correct or remove your listing."],
      ["Your choices", "You can access, correct or delete your account data, and opt out of the sale or sharing of personal information."],
    ]} />
  );
}
