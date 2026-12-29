'use client';

import { usePathname } from 'next/navigation';

/**
 * Hides public marketing chrome (Footer & Disclaimer bar) inside the private
 * /dashboard/* SaaS cockpit while keeping SSR output intact for all public pages.
 */
export function PublicOnly({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  if (pathname?.startsWith('/dashboard')) {
    return null;
  }
  return <>{children}</>;
}
