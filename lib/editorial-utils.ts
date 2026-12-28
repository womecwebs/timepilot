export interface HeadingAnchor {
  id: string;
  text: string;
}

export function slugifyHeading(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

export function extractMarkdownHeadings(markdown: string): HeadingAnchor[] {
  const headings: HeadingAnchor[] = [];
  const lines = markdown.split('\n');
  for (const line of lines) {
    const match = line.match(/^##\s+(.+)$/);
    if (match) {
      const text = match[1].replace(/[`*_[\]()]/g, '').trim();
      if (text) {
        headings.push({ id: slugifyHeading(text), text });
      }
    }
  }
  return headings;
}

export function countWords(text: string): number {
  const cleaned = text
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/[#>*_|`~-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return cleaned ? cleaned.split(' ').length : 0;
}

export function formatEditorialDate(dateStr: string, month: 'short' | 'long' = 'long'): string {
  return new Date(`${dateStr}T00:00:00Z`).toLocaleDateString('en-US', {
    month,
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  });
}
