import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

export function SaveToDashboardLink({
  href,
  label = 'Save to Dashboard',
  className = '',
}: {
  href: string;
  label?: string;
  className?: string;
}) {
  return (
    <Link
      href={href}
      className={`inline-flex items-center gap-1 border border-border bg-transparent px-2.5 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:border-foreground/40 hover:text-foreground whitespace-nowrap ${className}`}
    >
      <span>{label}</span>
      <ArrowRight className="h-3 w-3" />
    </Link>
  );
}
