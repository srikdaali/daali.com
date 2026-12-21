import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { formatDate } from "@/components/PostCard";
import { getPost, posts } from "@/lib/data";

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
    <article className="mx-auto max-w-3xl px-5 py-14">
      <Link href="/blog" className="text-sm font-semibold text-iris hover:underline">← All articles</Link>
      <h1 className="mt-4 font-display text-4xl leading-tight sm:text-5xl">{post.title}</h1>
      <p className="mt-3 text-sm text-muted">{formatDate(post.date)} · {post.readMinutes} min read</p>
      <p className="mt-8 text-xl leading-relaxed text-ink/80">{post.excerpt}</p>
      <div className="prose-daali mt-8">{post.body.map((para, i) => <p key={i}>{para}</p>)}</div>
    </article>
  );
}
