import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ArticleShell } from '@/components/article-shell';
import { getGuide, guides } from '@/lib/guide-content';
import {
  generateArticleSchema,
  generateBreadcrumbSchema,
  generateFAQSchema,
  SITE_URL,
} from '@/lib/seo-config';

export const dynamicParams = false;

export function generateStaticParams() {
  return guides.map((guide) => ({ slug: guide.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const guide = getGuide(slug);
  if (!guide) return {};
  const url = `${SITE_URL}/guides/${slug}`;
  const absoluteImage = `${SITE_URL}${guide.image}`;

  return {
    title: guide.title,
    description: guide.description,
    alternates: { canonical: url },
    openGraph: {
      type: 'article',
      url,
      title: guide.title,
      description: guide.description,
      images: [{ url: absoluteImage, width: 1200, height: 675, alt: guide.imageAlt }],
    },
    twitter: {
      card: 'summary_large_image',
      title: guide.title,
      description: guide.description,
      images: [absoluteImage],
    },
  };
}

export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const guide = getGuide(slug);
  if (!guide) notFound();

  const url = `${SITE_URL}/guides/${slug}`;
  const schemas = [
    generateBreadcrumbSchema([
      { name: 'Home', url: SITE_URL },
      { name: 'Guides', url: `${SITE_URL}/guides` },
      { name: guide.title, url },
    ]),
    generateFAQSchema(guide.faqs),
    generateArticleSchema(
      guide.title,
      guide.description,
      '2026-07-20',
      guide.dateModified,
      url
    ),
  ];

  return (
    <>
      {schemas.map((schema, index) => (
        <script
          key={index}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
        />
      ))}
      <ArticleShell guide={guide} />
    </>
  );
}
