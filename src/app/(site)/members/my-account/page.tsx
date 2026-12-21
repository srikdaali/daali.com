import type { Metadata } from "next";
import { AccountPanels } from "@/components/members/AccountPanels";

export const metadata: Metadata = { title: "Manage membership" };

export default function MyAccount() {
  return <AccountPanels />;
}
