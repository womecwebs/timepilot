'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { AdBanner728x150 } from '@/components/ad-units';
import { formatEditorialDate } from '@/lib/editorial-utils';
import type { BlogPost } from '@/lib/blog-content';

interface BlogListClientProps {
  posts: BlogPost[];
  categories: readonly string[];
}

export function BlogListClient({ posts, categories }: BlogListClientProps) {
  const [activeCategory, setActiveCategory] = useState<string>('All');

  const featuredPosts = posts.filter((p) => p.featured).slice(0, 3);
  const leadPost = featuredPosts[0] ?? posts[0];
  const secondaryPosts = featuredPosts.slice(1, 3);

  const filteredPosts =
    activeCategory === 'All'
      ? posts
      : posts.filter((post) => post.category === activeCategory);

  return (
    <div className="space-y-16">
      {/* Editorial 3-Tier Featured Blog Hero */}
      {leadPost && (
        <section aria-label="Featured articles" className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          {/* Lead Story */}
          <Link
            href={`/blog/${leadPost.slug}`}
            className="group relative flex min-h-[420px] lg:min-h-[500px] lg:col-span-7 flex-col justify-end overflow-hidden rounded-xl bg-neutral-900"
          >
            <img
              src={leadPost.image}
              alt={leadPost.imageAlt}
              referrerPolicy="no-referrer"
              className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-neutral-950 via-black/60 to-black/20"
            />
            <div className="relative p-6 sm:p-8 lg:p-10 text-white">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium tracking-wide text-neutral-300">
                <span>Featured</span>
                <span aria-hidden="true">·</span>
                <span>{leadPost.category}</span>
                <span aria-hidden="true">·</span>
                <span>{leadPost.readTime} read</span>
              </div>
              <h2 className="mt-3 max-w-2xl text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight leading-tight text-white [text-wrap:balance]">
                {leadPost.title}
              </h2>
              <p className="mt-3 max-w-xl text-sm sm:text-base leading-relaxed text-neutral-200 line-clamp-2">
                {leadPost.excerpt}
              </p>
              <div className="mt-5 flex items-center gap-2 text-sm font-semibold text-white">
                <span>Read guide</span>
                <ArrowRight
                  className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </div>
            </div>
          </Link>

          {/* Two Secondary Featured Stories */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-5 lg:col-span-5">
            {secondaryPosts.map((post) => (
              <Link
                key={post.slug}
                href={`/blog/${post.slug}`}
                className="group relative flex min-h-[240px] flex-col justify-end overflow-hidden rounded-xl bg-neutral-900"
              >
                <img
                  src={post.image}
                  alt={post.imageAlt}
                  referrerPolicy="no-referrer"
                  className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-neutral-950 via-black/60 to-black/20"
                />
                <div className="relative p-5 sm:p-6 text-white">
                  <div className="flex flex-wrap items-center gap-x-2 text-xs font-medium text-neutral-300">
                    <span>{post.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>{post.readTime} read</span>
                  </div>
                  <h2 className="mt-2 text-lg sm:text-xl font-bold tracking-tight leading-snug text-white line-clamp-2">
                    {post.title}
                  </h2>
                  <span className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-neutral-200 group-hover:text-white">
                    Read article
                    <ArrowRight
                      className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1"
                      aria-hidden="true"
                    />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Sponsored Partner Banner */}
      <AdBanner728x150 startIndex={0} />

      {/* Category Filter Bar + All Articles Grid */}
      <section aria-label="All blog articles" className="space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-border pb-5">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">Latest articles</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              In-depth, practical guides on travel recovery, global scheduling, and time zones.
            </p>
          </div>

          <div
            className="flex flex-wrap items-center gap-1 rounded-lg bg-muted p-1"
            role="group"
            aria-label="Filter articles by category"
          >
            {categories.map((cat) => {
              const active = activeCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setActiveCategory(cat)}
                  aria-pressed={active}
                  className={`whitespace-nowrap shrink-0 rounded-md px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                    active
                      ? 'bg-background text-foreground shadow-sm'
                      : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>

        {filteredPosts.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {filteredPosts.map((post) => (
              <Link
                key={post.slug}
                href={`/blog/${post.slug}`}
                className="group flex flex-col overflow-hidden rounded-xl border border-border bg-card transition-all duration-200 hover:border-foreground/30"
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-neutral-900">
                  <img
                    src={post.image}
                    alt={post.imageAlt}
                    referrerPolicy="no-referrer"
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="flex flex-1 flex-col p-6">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground">
                    <span className="font-medium text-foreground/80">{post.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>{formatEditorialDate(post.date, 'short')}</span>
                    <span aria-hidden="true">·</span>
                    <span>{post.readTime} read</span>
                  </div>
                  <h3 className="mt-3 text-lg font-bold tracking-tight leading-snug text-foreground group-hover:underline decoration-foreground/40 underline-offset-4">
                    {post.title}
                  </h3>
                  <p className="mt-2.5 flex-1 text-sm leading-relaxed text-muted-foreground line-clamp-3">
                    {post.excerpt}
                  </p>
                  <div className="mt-5 flex items-center justify-between pt-4 border-t border-border text-xs font-medium text-muted-foreground">
                    <span>{post.author}</span>
                    <span className="inline-flex items-center gap-1 font-semibold text-foreground">
                      Read
                      <ArrowRight
                        className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
                        aria-hidden="true"
                      />
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <p className="py-12 text-center text-muted-foreground">
            No articles found in this category yet.
          </p>
        )}
      </section>
    </div>
  );
}
