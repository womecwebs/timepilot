import Link from 'next/link';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { AdResponsiveBanner } from '@/components/ad-units';
import { EditorialSidebar } from '@/components/editorial-sidebar';
import { getRelatedGuides, guides, type GuideEntry } from '@/lib/guide-content';
import { formatEditorialDate, slugifyHeading } from '@/lib/editorial-utils';

function renderInlineBold(text: string) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={i} className="font-semibold text-foreground">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return part;
  });
}

export function ArticleShell({ guide }: { guide: GuideEntry }) {
  const headings = guide.sections.map((section) => ({
    id: slugifyHeading(section.heading),
    text: section.heading,
  }));
  const relatedGuides = getRelatedGuides(guide.slug, 3);
  const guideIndex = guides.findIndex((g) => g.slug === guide.slug);

  return (
    <>
      {/* Full-Width Editorial Hero with Background Photo */}
      <header className="relative w-full min-h-[380px] sm:min-h-[430px] flex items-end overflow-hidden bg-neutral-950">
        <img
          src={guide.image}
          alt={guide.imageAlt}
          referrerPolicy="no-referrer"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-neutral-950 via-black/70 to-black/40"
        />
        <div className="relative container mx-auto max-w-7xl px-4 pt-24 pb-12 sm:pb-14 text-white">
          <nav
            aria-label="Breadcrumb"
            className="mb-6 flex flex-wrap items-center gap-2 text-xs sm:text-sm text-neutral-300"
          >
            <Link href="/" className="hover:text-white transition-colors">
              Home
            </Link>
            <span aria-hidden="true">/</span>
            <Link href="/guides" className="hover:text-white transition-colors">
              Guides
            </Link>
            <span aria-hidden="true">/</span>
            <span className="text-white/90">{guide.category}</span>
          </nav>

          <div className="max-w-4xl">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs sm:text-sm font-medium text-neutral-200">
              <span>{guide.category}</span>
              <span aria-hidden="true">·</span>
              <span>Reviewed {formatEditorialDate(guide.dateModified)}</span>
              <span aria-hidden="true">·</span>
              <span>{guide.readTime} read</span>
            </div>

            <h1 className="mt-4 text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight leading-[1.12] text-white [text-wrap:balance]">
              {guide.title}
            </h1>

            <p className="mt-4 max-w-3xl text-base sm:text-lg leading-relaxed text-neutral-200">
              {guide.intro}
            </p>
          </div>
        </div>
      </header>

      {/* Main Content + Sticky Light-Dark Right Sidebar */}
      <div className="container mx-auto max-w-7xl px-4 py-12 sm:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_340px] gap-10 xl:gap-14 items-start">
          <article className="min-w-0">
            <p className="mb-8 text-xs italic text-muted-foreground border-b border-border pb-4">
              {guide.imageCaption}
            </p>

            {/* Key Takeaways */}
            <section
              aria-label="Key takeaways"
              className="mb-10 rounded-lg border border-border bg-muted/40 p-6 sm:p-7"
            >
              <h2 className="text-sm font-semibold uppercase tracking-wider text-foreground mb-4">
                Key takeaways
              </h2>
              <ul className="space-y-2.5 text-sm sm:text-[15px] leading-relaxed text-muted-foreground">
                {guide.keyTakeaways.map((point) => (
                  <li key={point} className="flex items-start gap-3">
                    <span aria-hidden="true" className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-foreground/70" />
                    <span>{renderInlineBold(point)}</span>
                  </li>
                ))}
              </ul>
            </section>

            {/* Guide Sections */}
            <div className="space-y-12">
              {guide.sections.map((section, idx) => (
                <div key={section.heading}>
                  <section>
                    <h2
                      id={slugifyHeading(section.heading)}
                      className="scroll-mt-24 pt-6 border-t border-border text-2xl sm:text-[1.75rem] font-bold tracking-tight text-foreground"
                    >
                      {section.heading}
                    </h2>

                    <div className="mt-4 space-y-4">
                      {section.paragraphs.map((paragraph) => (
                        <p
                          key={paragraph}
                          className="text-[16px] sm:text-[17px] leading-[1.8] text-muted-foreground"
                        >
                          {renderInlineBold(paragraph)}
                        </p>
                      ))}
                    </div>

                    {section.bullets && section.bullets.length > 0 && (
                      <ul className="mt-5 ml-5 list-disc space-y-2.5 text-[16px] leading-[1.75] text-muted-foreground">
                        {section.bullets.map((bullet) => (
                          <li key={bullet} className="pl-1">
                            {renderInlineBold(bullet)}
                          </li>
                        ))}
                      </ul>
                    )}

                    {section.table && (
                      <div className="mt-7 overflow-x-auto rounded-lg border border-border bg-card">
                        {section.table.caption && (
                          <p className="border-b border-border bg-muted/40 px-4 py-2.5 text-xs font-medium text-muted-foreground">
                            {section.table.caption}
                          </p>
                        )}
                        <table className="w-full min-w-[460px] border-collapse text-left text-sm tabular-nums">
                          <thead className="border-b border-border bg-muted/60 text-xs font-semibold uppercase tracking-wider text-foreground">
                            <tr>
                              {section.table.headers.map((header) => (
                                <th key={header} className="px-4 py-3 font-semibold">
                                  {header}
                                </th>
                              ))}
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-border">
                            {section.table.rows.map((row, rowIdx) => (
                              <tr key={rowIdx} className="transition-colors hover:bg-muted/30">
                                {row.map((cell, cellIdx) => (
                                  <td
                                    key={cellIdx}
                                    className={`px-4 py-3 leading-relaxed ${
                                      cellIdx === 0 ? 'font-medium text-foreground' : 'text-muted-foreground'
                                    }`}
                                  >
                                    {renderInlineBold(cell)}
                                  </td>
                                ))}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </section>

                  {idx === 0 && <AdResponsiveBanner startIndex={guideIndex >= 0 ? guideIndex : 1} className="mt-12" />}
                </div>
              ))}
            </div>

            {/* FAQs */}
            <section className="mt-14 pt-8 border-t border-border">
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight mb-6">
                Frequently asked questions
              </h2>
              <div className="space-y-4">
                {guide.faqs.map((faq) => (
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

            {/* Continue Planning */}
            <section className="mt-12 pt-8 border-t border-border">
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight mb-4">Continue planning</h2>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {guide.related.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="group flex items-center justify-between rounded-lg border border-border bg-card p-4 text-sm font-medium text-foreground transition-colors hover:border-foreground/40"
                  >
                    <span>{item.label}</span>
                    <ArrowRight
                      className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-foreground"
                      aria-hidden="true"
                    />
                  </Link>
                ))}
              </div>
            </section>

            <div className="mt-10">
              <Link
                href="/guides"
                className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                Back to all guides
              </Link>
            </div>
          </article>

          <EditorialSidebar
            headings={headings}
            relatedLinks={guide.related}
            adStartIndex={guideIndex >= 0 ? guideIndex % 6 : 0}
            skyscraperStartIndex={(guideIndex + 3) % 6}
          />
        </div>

        {/* More Guides Grid */}
        <section aria-label="More timezone guides" className="mt-20 pt-12 border-t border-border">
          <div className="flex items-end justify-between gap-4 mb-8">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">More from the library</h2>
            <Link
              href="/guides"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground whitespace-nowrap"
            >
              All guides
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {relatedGuides.map((rel) => (
              <Link
                key={rel.slug}
                href={`/guides/${rel.slug}`}
                className="group flex flex-col overflow-hidden rounded-xl border border-border bg-card transition-colors hover:border-foreground/30"
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-neutral-900">
                  <img
                    src={rel.image}
                    alt={rel.imageAlt}
                    referrerPolicy="no-referrer"
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <p className="text-xs text-muted-foreground">
                    {rel.category} · {rel.readTime} read
                  </p>
                  <h3 className="mt-2 text-base font-bold leading-snug text-foreground group-hover:underline decoration-foreground/40 underline-offset-4">
                    {rel.title}
                  </h3>
                  <p className="mt-2 text-sm text-muted-foreground line-clamp-2">
                    {rel.description}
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
