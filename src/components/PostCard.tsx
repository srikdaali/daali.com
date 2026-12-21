import Link from "next/link";
import { formatDate, type Post } from "@/lib/data";

const art = {
  indigo: ["#0E2620", "#FF4FCB"],
  marigold: ["#123227", "#8AA68C"],
  sage: ["#081915", "#F7F2E7"],
} as const;

export function PostCard({ post }: { post: Post }) {
  const [bg, fg] = art[post.tone];
  return (
    <Link href={`/blog/${post.slug}`} className="dl-post">
      <div className="art" style={{ background: bg }}>
        <svg viewBox="0 0 300 150" preserveAspectRatio="none" aria-hidden="true">
          <path d="M -10 110 C 40 110, 70 50, 120 62 S 190 120, 240 80 S 290 40, 310 60" fill="none" stroke={fg} strokeOpacity="0.5" strokeWidth="1.5" strokeDasharray="1 6" strokeLinecap="round" />
          <circle cx="120" cy="62" r="4" fill="#8AA68C" />
          <circle cx="240" cy="80" r="6" fill={fg} />
          <circle cx="240" cy="80" r="11" fill="none" stroke={fg} strokeOpacity="0.6" />
        </svg>
      </div>
      <div className="body">
        <time dateTime={post.date}>{formatDate(post.date, { month: "long", day: "numeric", year: "numeric" })} · {post.readMinutes} min read</time>
        <h3>{post.title}</h3>
        <p>{post.excerpt}</p>
      </div>
    </Link>
  );
}
