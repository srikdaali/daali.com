import { Suspense } from "react";
import { Journey } from "@/components/PageIntro";
import { MemberGreeting } from "@/components/members/MemberGreeting";
import { MemberSubnav } from "@/components/members/MemberSubnav";
import { MembersGate } from "@/components/members/MembersGate";
import { demoMember } from "@/lib/data";

export default function MembersLayout({ children }: LayoutProps<"/members">) {
  return (
    <>
      <MembersGate />
      <section className="dl-band slim">
        <div className="dl-band-inner">
          <p className="dl-eyebrow">Member area · demo account</p>
          <h1 className="dl-h1">
            <Suspense fallback={<>Hello, {demoMember.firstName}.</>}>
              <MemberGreeting />
            </Suspense>
          </h1>
        </div>
        <Journey />
      </section>
      <div className="dl-page" style={{ paddingTop: 0 }}>
        <Suspense fallback={<nav className="dl-subnav" aria-label="Member area" />}>
          <MemberSubnav />
        </Suspense>
        {children}
      </div>
    </>
  );
}
