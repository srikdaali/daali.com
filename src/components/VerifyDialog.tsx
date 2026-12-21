"use client";

import { useRouter } from "next/navigation";
import { useRef } from "react";
import { STATES } from "@/lib/data";

type Props = { label?: string; className?: string; defaults: { firstName: string; lastName: string; city: string; state: string; zip: string } };

export function VerifyDialog({ label = "Verify my profile", className = "btn-ink w-full text-sm", defaults }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const router = useRouter();
  return (
    <>
      <button type="button" className={className} onClick={() => ref.current?.showModal()}>{label}</button>
      <dialog ref={ref} className="m-auto w-[min(32rem,calc(100%-2rem))] rounded-3xl p-0 backdrop:bg-ink/60 backdrop:backdrop-blur-sm">
        <form
          className="space-y-4 p-7"
          onSubmit={(e) => {
            e.preventDefault();
            const f = new FormData(e.currentTarget);
            ref.current?.close();
            const qs = new URLSearchParams({ lastName: String(f.get("lastName")), location: String(f.get("state")) });
            router.push(`/search?${qs}`);
          }}
        >
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="font-display text-2xl">Confirm it&apos;s you</h2>
              <p className="mt-1 text-sm text-muted">We use these details to find your public listing. Nothing is shared.</p>
            </div>
            <button type="button" aria-label="Close" onClick={() => ref.current?.close()} className="grid h-9 w-9 place-items-center rounded-full hover:bg-paper">✕</button>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <input name="firstName" aria-label="First name" defaultValue={defaults.firstName} className="field" required />
            <input name="lastName" aria-label="Last name" defaultValue={defaults.lastName} className="field" required />
            <input name="city" aria-label="City" defaultValue={defaults.city} className="field" />
            <div className="grid grid-cols-2 gap-3">
              <select name="state" aria-label="State" defaultValue={defaults.state} className="field px-3">
                {Object.keys(STATES).map((s) => <option key={s}>{s}</option>)}
              </select>
              <input name="zip" aria-label="ZIP" defaultValue={defaults.zip} className="field" inputMode="numeric" />
            </div>
          </div>
          <button className="btn-primary w-full">Find my listing</button>
        </form>
      </dialog>
    </>
  );
}
