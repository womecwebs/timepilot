export function trackEvent(name: string, params: Record<string, string | number | boolean> = {}) {
  if (typeof window === 'undefined') return;
  const gtag = (window as typeof window & { gtag?: (...args: unknown[]) => void }).gtag;
  gtag?.('event', name, params);
}

export function trackAffiliateClick(partner: string, offerId: string, placement: string) {
  trackEvent('affiliate_click', {
    partner,
    offer_id: offerId,
    placement,
  });
}

export function trackToolAction(tool: string, action: string, detail?: string) {
  trackEvent('tool_action', {
    tool,
    action,
    ...(detail ? { detail } : {}),
  });
}

export function trackDashboardEvent(action: string, mode: 'account' | 'supabase' = 'account') {
  trackEvent('dashboard_event', {
    action,
    mode,
  });
}
