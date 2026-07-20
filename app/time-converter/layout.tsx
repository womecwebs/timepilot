import type { Metadata } from 'next';
import { generateArticleSchema, generateBreadcrumbSchema, generateFAQSchema, SITE_URL } from '@/lib/seo-config';

export const metadata: Metadata = {
  title: 'Time Zone Converter',
  description: 'Convert a date and time between cities with DST gap detection, local business context, weather, holidays, and meeting-planning links.',
  alternates: { canonical: '/time-converter' },
  openGraph: { type: 'website', url: '/time-converter', title: 'Date-Aware Time Zone Converter', description: 'Convert city times accurately and plan across DST, working hours, weather, and holidays.' },
  twitter: { card: 'summary', title: 'Date-Aware Time Zone Converter', description: 'Convert city times accurately and plan across DST, working hours, weather, and holidays.' },
};

export default function RouteLayout({ children }: { children: React.ReactNode }) {
  const description='Convert a date and time between cities with DST gap detection, local business context, weather, holidays, and meeting-planning links.';
  const schemas=[generateBreadcrumbSchema([{name:'Home',url:SITE_URL},{name:'Time Zone Converter',url:`${SITE_URL}/time-converter`}]),generateFAQSchema([{question:'Does the converter account for daylight saving time?',answer:'Yes. It applies the IANA timezone rule for the selected date and warns about missing or repeated local times.'},{question:'Are timezone abbreviations reliable?',answer:'Abbreviations can be ambiguous. TimePilot uses city-linked IANA timezone identifiers.'}]),generateArticleSchema('How to convert time zones accurately',description,'2026-07-20','2026-07-20',`${SITE_URL}/time-converter`)];
  return <>{schemas.map((schema,index)=><script key={index} type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(schema)}}/>)}{children}</>;
}
