import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ContactFile } from "@/components/file/ContactFile";
import { fullName, getPerson, location, people } from "@/lib/data";

export function generateStaticParams() {
  return people.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/people/[slug]">): Promise<Metadata> {
  const p = getPerson((await params).slug);
  return { title: p ? `${fullName(p)} · ${location(p)} · Contact File` : "Contact file not found" };
}

export default async function PersonPage({ params }: PageProps<"/people/[slug]">) {
  const p = getPerson((await params).slug);
  if (!p) notFound();
  return <ContactFile person={p} />;
}
