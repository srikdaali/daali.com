import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { formatDate, getPost, posts } from "@/lib/data";

export function generateStaticParams() {
  return posts.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/blog/[slug]">): Promise<Metadata> {
  const post = getPost((await params).slug);
  return { title: post?.title ?? "Article not found", description: post?.excerpt };
}

export default async function PostPage({ params }: PageProps<"/blog/[slug]">) {
  const post = getPost((await params).slug);
  if (!post) notFound();
  return (
    <article className="dl-page narrow">
      <Link href="/blog" className="dl-link" style={{ fontSize: 14 }}>← All articles</Link>
      <p className="dl-eyebrow" style={{ marginTop: 28 }}>{formatDate(post.date, { month: "long", day: "numeric", year: "numeric" })} · {post.readMinutes} min read</p>
      <h1 className="dl-h1">{post.title}</h1>
      <p className="dl-lede" style={{ fontSize: 19 }}>{post.excerpt}</p>
      <hr className="dl-rule" />
      <div className="dl-prose">{post.body.map((para, i) => <p key={i}>{para}</p>)}</div>
    </article>
  );
}
