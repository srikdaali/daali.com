import Link from "next/link";
import { BrandMark } from "@/components/Brand";
import "@/styles/site.css";

export default function NotFound() {
  return (
    <main id="main" className="dl-404">
      <BrandMark size={56} />
      <p className="dl-eyebrow" style={{ marginTop: 24 }}>404</p>
      <h1 className="dl-h1">We couldn&apos;t find that page.</h1>
      <p className="dl-lede" style={{ margin: "12px auto 32px" }}>It may have moved, or the link may be mistyped.</p>
      <Link href="/" className="dl-btn ink">Back to home</Link>
    </main>
  );
}
