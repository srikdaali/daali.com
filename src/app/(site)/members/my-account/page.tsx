import type { Metadata } from "next";
import Link from "next/link";
import { demoMember } from "@/lib/data";
import { formatDate } from "@/components/PostCard";

export const metadata: Metadata = { title: "My account" };

export default function MyAccount() {
  const me = demoMember;
  return (
    <div className="grid gap-6 md:grid-cols-2">
      <section className="card p-6 sm:p-8">
        <h2 className="font-display text-2xl">Membership</h2>
        <dl className="mt-5 space-y-3 text-sm">
          <Row k="Plan" v={me.plan} />
          <Row k="Renews on" v={formatDate(me.renews)} />
          <Row k="Status" v="Active" />
        </dl>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/join" className="btn-ink text-sm">Change plan</Link>
          <button type="button" className="btn-ghost text-sm" disabled title="Not connected in the preview">Cancel membership</button>
        </div>
      </section>
      <section className="card p-6 sm:p-8">
        <h2 className="font-display text-2xl">Profile</h2>
        <dl className="mt-5 space-y-3 text-sm">
          <Row k="Name" v={`${me.firstName} ${me.lastName}`} />
          <Row k="Location" v={`${me.city}, ${me.state} ${me.zip}`} />
          <Row k="Email" v="jordan@example.com" />
        </dl>
        <Link href="/privacyrequest" className="mt-6 inline-block text-sm font-semibold text-iris hover:underline">Privacy choices & listing removal →</Link>
      </section>
    </div>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex justify-between gap-4 border-b border-line pb-3">
      <dt className="text-muted">{k}</dt>
      <dd className="font-semibold">{v}</dd>
    </div>
  );
}
