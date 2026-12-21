import Link from "next/link";
import type { Post } from "@/lib/data";

const tones = {
  indigo: "from-ink to-iris text-white",
  marigold: "from-marigold to-[#f7c97a] text-ink",
  sage: "from-sage to-[#86ae9c] text-white",
};

export function formatDate(d: string) {
  return new Date(d + "T12:00:00Z").toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
}

export function PostCard({ post }: { post: Post }) {
  return (
    <article className="card group relative flex flex-col overflow-hidden">
      <div className={`relative h-40 bg-gradient-to-br ${tones[post.tone]} p-5`}>
        <svg viewBox="0 0 200 120" className="absolute right-0 bottom-0 h-full opacity-25" aria-hidden="true">
          {Array.from({ length: 6 }, (_, i) => (
            <circle key={i} cx={150} cy={110} r={20 + i * 18} fill="none" stroke="currentColor" strokeWidth="1.5" />
          ))}
        </svg>
        <span className="relative text-xs font-bold uppercase tracking-[0.18em] opacity-80">{post.readMinutes} min read</span>
      </div>
      <div className="flex flex-1 flex-col gap-2 p-5">
        <time className="text-xs font-semibold text-muted" dateTime={post.date}>{formatDate(post.date)}</time>
        <h3 className="font-display text-xl leading-snug">
          <Link href={`/blog/${post.slug}`} className="after:absolute after:inset-0 group-hover:text-iris">
            {post.title}
          </Link>
        </h3>
        <p className="text-sm leading-relaxed text-muted">{post.excerpt}</p>
      </div>
    </article>
  );
}
