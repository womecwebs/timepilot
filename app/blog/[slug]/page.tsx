import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { BlogShareButton } from '@/components/blog-share-button';
import { MarkdownBody } from '@/components/markdown-body';
import { EditorialSidebar } from '@/components/editorial-sidebar';
import { AdResponsiveBanner } from '@/components/ad-units';
import { blogPosts, getBlogPost, getRelatedBlogPosts } from '@/lib/blog-content';
import { extractMarkdownHeadings, formatEditorialDate } from '@/lib/editorial-utils';
import {
  SITE_URL,
  generateArticleSchema,
  generateBreadcrumbSchema,
  generateFAQSchema,
} from '@/lib/seo-config';

interface Props {
  params: Promise<{ slug: string }>;
}

export const dynamicParams = false;

export async function generateStaticParams() {
  return blogPosts.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const resolvedParams = await params;
  const post = getBlogPost(resolvedParams.slug);

  if (!post) return {};

  const absoluteImage = `${SITE_URL}${post.image}`;

  return {
    title: post.title,
    description: post.excerpt,
    alternates: { canonical: `/blog/${post.slug}` },
    openGraph: {
      title: post.title,
      description: post.excerpt,
      type: 'article',
      publishedTime: post.date,
      modifiedTime: post.dateModified,
      authors: [post.author],
      url: `${SITE_URL}/blog/${post.slug}`,
      images: [{ url: absoluteImage, width: 1200, height: 675, alt: post.imageAlt }],
    },
    twitter: {
      card: 'summary_large_image',
      title: post.title,
      description: post.excerpt,
      images: [absoluteImage],
    },
  };
}

export default async function BlogPostPage({ params }: Props) {
  const resolvedParams = await params;
  const post = getBlogPost(resolvedParams.slug);

  if (!post) {
    notFound();
  }

  const pageUrl = `${SITE_URL}/blog/${post.slug}`;
  const headings = extractMarkdownHeadings(post.content);
  const relatedPosts = getRelatedBlogPosts(post.slug, 3);
  const articleIndex = blogPosts.findIndex((p) => p.slug === post.slug);

  const articleSchema = generateArticleSchema(
    post.title,
    post.excerpt,
    post.date,
    post.dateModified,
    pageUrl
  );
  const breadcrumbSchema = generateBreadcrumbSchema([
    { name: 'Home', url: SITE_URL },
    { name: 'Blog', url: `${SITE_URL}/blog` },
    { name: post.title, url: pageUrl },
  ]);
  const faqSchema = generateFAQSchema(post.faqs);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />

      {/* Full-Width Editorial Hero with Background Photo */}
      <header className="relative w-full min-h-[420px] sm:min-h-[480px] flex items-end overflow-hidden bg-neutral-950">
        <img
          src={post.image}
          alt={post.imageAlt}
          referrerPolicy="no-referrer"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-neutral-950 via-black/70 to-black/40"
        />
        <div className="relative container mx-auto max-w-7xl px-4 pt-24 pb-12 sm:pb-14 text-white">
          <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center gap-2 text-xs sm:text-sm text-neutral-300">
            <Link href="/" className="hover:text-white transition-colors">
              Home
            </Link>
            <span aria-hidden="true">/</span>
            <Link href="/blog" className="hover:text-white transition-colors">
              Blog
            </Link>
            <span aria-hidden="true">/</span>
            <span className="text-white/90 truncate max-w-[260px] sm:max-w-none">
              {post.category}
            </span>
          </nav>

          <div className="max-w-4xl">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs sm:text-sm font-medium text-neutral-200">
              <span>{post.category}</span>
              <span aria-hidden="true">·</span>
              <span>{post.author}</span>
              <span aria-hidden="true">·</span>
              <span>{formatEditorialDate(post.date)}</span>
              <span aria-hidden="true">·</span>
              <span>{post.readTime} read</span>
            </div>

            <h1 className="mt-4 text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight leading-[1.12] text-white [text-wrap:balance]">
              {post.title}
            </h1>

            <p className="mt-4 max-w-3xl text-base sm:text-lg lg:text-xl leading-relaxed text-neutral-200">
              {post.excerpt}
            </p>
          </div>
        </div>
      </header>

      {/* Main Content + Sticky Light-Dark Right Sidebar */}
      <div className="container mx-auto max-w-7xl px-4 py-12 sm:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_340px] gap-10 xl:gap-14 items-start">
          <article className="min-w-0">
            <p className="mb-8 text-xs italic text-muted-foreground border-b border-border pb-4">
              {post.imageCaption}
            </p>

            {/* Key Takeaways Panel */}
            <section
              aria-label="Key takeaways"
              className="mb-10 rounded-lg border border-border bg-muted/40 p-6 sm:p-7"
            >
              <h2 className="text-sm font-semibold uppercase tracking-wider text-foreground mb-4">
                Key takeaways
              </h2>
              <ul className="space-y-2.5 text-sm sm:text-[15px] leading-relaxed text-muted-foreground">
                {post.keyTakeaways.map((point) => (
                  <li key={point} className="flex items-start gap-3">
                    <span aria-hidden="true" className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-foreground/70" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </section>

            {/* Long-Form Rich Markdown Article */}
            <MarkdownBody content={post.content} />

            {/* Mid-Footer Responsive Banner Inside Article */}
            <AdResponsiveBanner startIndex={articleIndex >= 0 ? articleIndex : 0} className="my-12" />

            {/* Frequently Asked Questions */}
            {post.faqs.length > 0 && (
              <section className="mt-14 pt-8 border-t border-border">
                <h2 className="text-2xl sm:text-3xl font-bold tracking-tight mb-6">
                  Frequently asked questions
                </h2>
                <div className="space-y-4">
                  {post.faqs.map((faq) => (
                    <div key={faq.question} className="rounded-lg border border-border bg-card p-6">
                      <h3 className="text-base sm:text-lg font-semibold text-foreground">
                        {faq.question}
                      </h3>
                      <p className="mt-2.5 text-sm sm:text-[15px] leading-relaxed text-muted-foreground">
                        {faq.answer}
                      </p>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Author & Share Strip */}
            <div className="mt-12 flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-lg border border-border bg-muted/30 p-6">
              <div>
                <p className="text-sm font-semibold text-foreground">{post.author}</p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  Updated {formatEditorialDate(post.dateModified)} · Verified against IANA timezone rules
                </p>
              </div>
              <BlogShareButton title={post.title} url={pageUrl} />
            </div>

            <div className="mt-8">
              <Link
                href="/blog"
                className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                Back to all articles
              </Link>
            </div>
          </article>

          <EditorialSidebar
            headings={headings}
            adStartIndex={articleIndex >= 0 ? articleIndex : 0}
            skyscraperStartIndex={(articleIndex + 2) % 6}
          />
        </div>

        {/* Continue Reading Grid */}
        <section aria-label="Related articles" className="mt-20 pt-12 border-t border-border">
          <div className="flex items-end justify-between gap-4 mb-8">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">Continue reading</h2>
            <Link
              href="/blog"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground whitespace-nowrap"
            >
              View all
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {relatedPosts.map((related) => (
              <Link
                key={related.slug}
                href={`/blog/${related.slug}`}
                className="group flex flex-col overflow-hidden rounded-xl border border-border bg-card transition-colors hover:border-foreground/30"
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-neutral-900">
                  <img
                    src={related.image}
                    alt={related.imageAlt}
                    referrerPolicy="no-referrer"
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <p className="text-xs text-muted-foreground">
                    {related.category} · {related.readTime} read
                  </p>
                  <h3 className="mt-2 text-base font-bold leading-snug text-foreground group-hover:underline decoration-foreground/40 underline-offset-4">
                    {related.title}
                  </h3>
                  <p className="mt-2 text-sm text-muted-foreground line-clamp-2">
                    {related.excerpt}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}
