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
      className={`inline-flex items-center gap-1.5 rounded-none border border-white/15 bg-white/5 px-2.5 py-1.5 text-[11px] font-medium text-neutral-300 transition-colors hover:border-white/40 hover:bg-white/10 hover:text-white whitespace-nowrap shrink-0 ${className}`}
    >
      <span>{label}</span>
      <ArrowRight className="h-3 w-3" />
    </Link>
  );
}
