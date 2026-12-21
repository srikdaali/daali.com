import Link from "next/link";
import { LogoMark } from "@/components/Logo";

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center px-5 py-24 text-center">
      <LogoMark className="h-16 w-16" />
      <h1 className="mt-6 font-display text-4xl">We couldn&apos;t find that page.</h1>
      <p className="mt-3 text-muted">It may have moved, or the link may be mistyped.</p>
      <Link href="/" className="btn-ink mt-8">Back to home</Link>
    </div>
  );
}
