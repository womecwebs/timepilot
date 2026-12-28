'use client';

import React from 'react';
import Link from 'next/link';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { slugifyHeading } from '@/lib/editorial-utils';

interface MarkdownBodyProps {
  content: string;
}

function getNodeText(node: React.ReactNode): string {
  if (typeof node === 'string' || typeof node === 'number') return String(node);
  if (Array.isArray(node)) return node.map(getNodeText).join('');
  if (React.isValidElement(node)) {
    const props = node.props as { children?: React.ReactNode };
    return getNodeText(props.children);
  }
  return '';
}

export function MarkdownBody({ content }: MarkdownBodyProps) {
  return (
    <div className="editorial-markdown max-w-none">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          h2: ({ children }) => {
            const text = getNodeText(children);
            const id = slugifyHeading(text);
            return (
              <h2
                id={id}
                className="scroll-mt-24 mt-14 mb-5 pt-6 border-t border-border text-2xl sm:text-[1.75rem] font-bold tracking-tight text-foreground leading-tight"
              >
                {children}
              </h2>
            );
          },
          h3: ({ children }) => (
            <h3 className="mt-9 mb-3 text-xl font-semibold tracking-tight text-foreground leading-snug">
              {children}
            </h3>
          ),
          p: ({ children }) => (
            <p className="mb-5 text-[16px] sm:text-[17px] leading-[1.8] text-muted-foreground">
              {children}
            </p>
          ),
          ul: ({ children }) => (
            <ul className="mb-6 ml-5 list-disc space-y-2.5 text-[16px] leading-[1.75] text-muted-foreground marker:text-foreground/60">
              {children}
            </ul>
          ),
          ol: ({ children }) => (
            <ol className="mb-6 ml-5 list-decimal space-y-3 text-[16px] leading-[1.75] text-muted-foreground marker:font-semibold marker:text-foreground">
              {children}
            </ol>
          ),
          li: ({ children }) => <li className="pl-1">{children}</li>,
          strong: ({ children }) => (
            <strong className="font-semibold text-foreground">{children}</strong>
          ),
          em: ({ children }) => <em className="italic text-foreground/90">{children}</em>,
          blockquote: ({ children }) => (
            <blockquote className="my-8 border-y border-border py-5 px-2 sm:px-4 text-lg leading-relaxed text-foreground/90 italic">
              {children}
            </blockquote>
          ),
          hr: () => <hr className="my-10 border-border" />,
          code: ({ children }) => (
            <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-[0.875em] text-foreground">
              {children}
            </code>
          ),
          table: ({ children }) => (
            <div className="my-8 overflow-x-auto rounded-lg border border-border bg-card">
              <table className="w-full min-w-[520px] border-collapse text-left text-sm tabular-nums">
                {children}
              </table>
            </div>
          ),
          thead: ({ children }) => (
            <thead className="border-b border-border bg-muted/60 text-xs font-semibold uppercase tracking-wider text-foreground">
              {children}
            </thead>
          ),
          tbody: ({ children }) => <tbody className="divide-y divide-border">{children}</tbody>,
          tr: ({ children }) => <tr className="transition-colors hover:bg-muted/30">{children}</tr>,
          th: ({ children }) => <th className="px-4 py-3 font-semibold">{children}</th>,
          td: ({ children }) => (
            <td className="px-4 py-3 leading-relaxed text-muted-foreground">{children}</td>
          ),
          a: ({ href, children }) => {
            const url = href || '#';
            if (url.startsWith('/')) {
              return (
                <Link
                  href={url}
                  className="font-medium text-foreground underline decoration-foreground/40 underline-offset-4 transition-colors hover:decoration-foreground"
                >
                  {children}
                </Link>
              );
            }
            return (
              <a
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-foreground underline decoration-foreground/40 underline-offset-4 transition-colors hover:decoration-foreground"
              >
                {children}
              </a>
            );
          },
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
