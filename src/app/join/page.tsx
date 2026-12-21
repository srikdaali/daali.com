import type { Metadata } from "next";
import Link from "next/link";
import { AuthForm } from "@/components/AuthForm";
import { plans } from "@/lib/data";

export const metadata: Metadata = { title: "Join daali" };

export default function Join() {
  return (
    <div className="petal-bg bg-ink">
      <div className="mx-auto max-w-7xl px-5 py-16">
        <div className="text-center text-white">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-marigold">Membership</p>
          <h1 className="mt-2 font-display text-5xl">Pick a plan that fits.</h1>
          <p className="mx-auto mt-3 max-w-xl text-white/70">Every plan includes unlimited searches. Cancel anytime from your account.</p>
        </div>
        <ul className="mt-12 grid gap-5 md:grid-cols-3">
          {plans.map((p) => (
            <li key={p.id} className={`card relative flex flex-col p-7 ${p.featured ? "ring-4 ring-marigold" : ""}`}>
              <span className={`self-start rounded-full px-3 py-1 text-xs font-bold ${p.featured ? "bg-marigold text-ink" : "bg-paper text-muted"}`}>{p.note}</span>
              <h2 className="mt-4 font-display text-2xl">{p.name}</h2>
              <p className="mt-2"><span className="font-display text-5xl">{p.price}</span></p>
              <p className="text-sm text-muted">{p.period}</p>
              <ul className="mt-6 flex-1 space-y-2 text-sm">
                {p.features.map((f) => (
                  <li key={f} className="flex gap-2"><span className="text-sage">✓</span>{f}</li>
                ))}
              </ul>
              <a href={`#signup`} className={`${p.featured ? "btn-primary" : "btn-ghost"} mt-6`}>Choose {p.name}</a>
            </li>
          ))}
        </ul>
        <div id="signup" className="card mx-auto mt-12 max-w-lg scroll-mt-24 p-8">
          <h2 className="font-display text-3xl">Create your account</h2>
          <p className="mb-6 mt-1 text-sm text-muted">
            Already a member? <Link href="/login" className="font-semibold text-iris">Log in</Link>
          </p>
          <AuthForm mode="join" />
        </div>
      </div>
    </div>
  );
}
