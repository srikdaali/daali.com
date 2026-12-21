import type { Metadata } from "next";
import { PageIntro } from "@/components/PageIntro";
import { PostCard } from "@/components/PostCard";
import { posts } from "@/lib/data";

export const metadata: Metadata = { title: "Blog" };

export default function Blog() {
  return (
    <>
      <PageIntro eyebrow="Blog" title="Guides for finding people and staying in touch." />
      <div className="mx-auto grid max-w-7xl gap-5 px-5 py-12 md:grid-cols-2 lg:grid-cols-3">
        {posts.map((p) => <PostCard key={p.slug} post={p} />)}
      </div>
    </>
  );
}
