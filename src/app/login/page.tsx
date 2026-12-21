import type { Metadata } from "next";
import Link from "next/link";
import { AuthForm } from "@/components/AuthForm";
import { LogoMark } from "@/components/Logo";

export const metadata: Metadata = { title: "Log in" };

export default function Login() {
  return (
    <div className="mx-auto grid max-w-5xl gap-10 px-5 py-16 md:grid-cols-2 md:items-center">
      <div>
        <LogoMark className="h-16 w-16" />
        <h1 className="mt-6 font-display text-5xl">Welcome back.</h1>
        <p className="mt-3 text-lg text-muted">Pick up where you left off: your searches, connections and alerts are waiting.</p>
      </div>
      <div className="card p-8">
        <AuthForm mode="login" />
        <p className="mt-6 text-center text-sm text-muted">
          New to daali? <Link href="/join" className="font-semibold text-iris">Join now</Link>
        </p>
      </div>
    </div>
  );
}
