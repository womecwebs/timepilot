import Link from 'next/link';
import { Globe } from 'lucide-react';

const footerLinks = {
  tools: [
    { name: 'Meeting Time Calculator', href: '/tools/meeting-time-calculator' },
    { name: 'Business Hours Calculator', href: '/tools/business-hours-calculator' },
    { name: 'Meeting Rotation Planner', href: '/remote-work/meeting-rotation-planner' },
    { name: 'World Clock', href: '/clock' },
    { name: 'Time Converter', href: '/time-converter' },
    { name: 'Time Difference', href: '/time-difference' },
    { name: 'Meeting Planner', href: '/meeting-planner' },
    { name: 'Jet Lag Calculator', href: '/jet-lag-calculator' },
    { name: 'World Weather', href: '/weather' },
    { name: 'City Pair Directories', href: '/time-difference/city-pairs' },
    { name: 'Meeting Pair Directory', href: '/meeting-planner/city-pairs' },
    { name: 'Jet Lag Pair Directory', href: '/jet-lag/city-pairs' },
  ],
  cities: [
    { name: 'Time in London', href: '/clock/london' },
    { name: 'Time in New York', href: '/clock/new-york' },
    { name: 'Time in Tokyo', href: '/clock/tokyo' },
    { name: 'Time in Dubai', href: '/clock/dubai' },
    { name: 'Time in Singapore', href: '/clock/singapore' },
  ],
  company: [
    { name: 'About', href: '/about' },
    { name: 'Blog', href: '/blog' },
    { name: 'Contact', href: '/contact' },
    { name: 'Methodology', href: '/methodology' },
    { name: 'Editorial Policy', href: '/editorial-policy' },
    { name: 'Guides', href: '/guides' },
    { name: 'Free Widget', href: '/widgets' },
  ],
  legal: [
    { name: 'Privacy Policy', href: '/privacy-policy' },
    { name: 'Terms of Service', href: '/terms' },
    { name: 'Affiliate Disclosure', href: '/affiliate-disclosure' },
    { name: 'Disclaimer', href: '/disclaimer' },
  ],
};

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t bg-background">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-8">
          {/* Brand */}
          <div className="col-span-2 md:col-span-4 lg:col-span-1">
            <Link href="/" className="flex items-center gap-2 font-bold text-xl mb-4">
              <Globe className="h-6 w-6 text-primary" />
              <span>TimePilot</span>
            </Link>
            <p className="text-sm text-muted-foreground mb-4">
              Scheduling intelligence for global teams. Find when people should meet, not only what time it is.
            </p>
          </div>

          {/* Tools */}
          <div>
            <h3 className="font-semibold mb-3">Tools</h3>
            <ul className="space-y-2">
              {footerLinks.tools.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Popular Cities */}
          <div>
            <h3 className="font-semibold mb-3">Popular Cities</h3>
            <ul className="space-y-2">
              {footerLinks.cities.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Company */}
          <div>
            <h3 className="font-semibold mb-3">Company</h3>
            <ul className="space-y-2">
              {footerLinks.company.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h3 className="font-semibold mb-3">Legal</h3>
            <ul className="space-y-2">
              {footerLinks.legal.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom */}
        <div className="mt-12 pt-8 border-t flex flex-col sm:flex-row justify-between items-center gap-4">
          <p className="text-sm text-muted-foreground">
            © {currentYear} TimePilot. All rights reserved.
          </p>
          <p className="text-xs text-muted-foreground">
            Date-aware scheduling for global teams, travelers, and event organizers.
          </p>
        </div>
      </div>
    </footer>
  );
}
