import type { Metadata } from "next";
import { PageIntro } from "@/components/PageIntro";
import { PostCard } from "@/components/PostCard";
import { posts } from "@/lib/data";

export const metadata: Metadata = { title: "Blog" };

export default function Blog() {
  return (
    <>
      <PageIntro eyebrow="Blog" title={<>Guides for finding people and <em>staying in touch.</em></>} />
      <div className="dl-page">
        <div className="dl-grid c3">{posts.map((p) => <PostCard key={p.slug} post={p} />)}</div>
      </div>
    </>
  );
}
