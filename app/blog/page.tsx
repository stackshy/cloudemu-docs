import type { Metadata } from 'next';
import Link from 'next/link';
import { blogSource } from '@/lib/source';

export const metadata: Metadata = {
  title: 'Blog',
  description: 'Architecture deep-dives, design notes, and product updates from the cloudemu team.',
  alternates: { canonical: '/blog' },
};

export default function BlogPage() {
  const posts = [...blogSource.getPages()].sort((a, b) => {
    const da = (a.data as { date?: string }).date ?? '';
    const db = (b.data as { date?: string }).date ?? '';
    return db.localeCompare(da);
  });

  return (
    <main className="mx-auto w-full min-w-0 max-w-2xl px-6 py-14">
      <header className="flex flex-col gap-3 border-b border-line pb-7">
        <span className="u-eyebrow">Blog</span>
        <h1 className="font-serif text-[clamp(38px,7vw,64px)] font-extrabold leading-[0.95] tracking-[-0.03em] text-ink">
          The cloudemu blog
        </h1>
        <p className="max-w-xl text-lg leading-relaxed text-ink-2">
          Architecture deep-dives, design notes, and product updates from the team
          building cloudemu.
        </p>
      </header>

      <div>
        {posts.map((post) => {
          const meta = post.data as { date?: string; author?: string };
          return (
            <Link
              key={post.url}
              href={post.url}
              className="group grid grid-cols-1 items-baseline gap-x-8 gap-y-1.5 border-b border-line py-6 md:grid-cols-[120px_1fr]"
            >
              <time className="font-mono text-xs uppercase tracking-widest text-ink-3 tabular-nums">
                {meta.date}
              </time>
              <div className="flex flex-col gap-2">
                <h2 className="font-serif text-2xl font-semibold tracking-[-0.015em] text-ink transition-colors group-hover:text-accent">
                  {post.data.title}
                </h2>
                <p className="text-sm leading-relaxed text-ink-2">{post.data.description}</p>
                {meta.author && (
                  <span className="mt-1 font-mono text-xs uppercase tracking-widest text-ink-3">
                    By {meta.author}
                  </span>
                )}
              </div>
            </Link>
          );
        })}
      </div>
    </main>
  );
}
