import { MemberNav } from "@/components/MemberNav";
import { demoMember } from "@/lib/data";

export default function MembersLayout({ children }: LayoutProps<"/members">) {
  return (
    <>
      <section className="petal-bg bg-ink text-white">
        <div className="mx-auto max-w-7xl px-5 pt-10 pb-4">
          <p className="text-sm text-white/60">Member area · demo account</p>
          <h1 className="mt-1 font-display text-4xl">Hello, {demoMember.firstName}.</h1>
          <div className="mt-6"><MemberNav /></div>
        </div>
      </section>
      <div className="mx-auto max-w-7xl px-5 py-10">{children}</div>
    </>
  );
}
