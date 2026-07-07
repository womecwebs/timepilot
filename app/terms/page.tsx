import { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Terms of Service - TimePilot',
  description: 'Terms and conditions for using TimePilot.',
};

export default function TermsPage() {
  return (
    <div className="container mx-auto px-4 py-12">
      <div className="max-w-3xl mx-auto">
        <h1 className="text-3xl font-bold mb-8">Terms of Service</h1>

        <p className="text-muted-foreground mb-8">
          Last updated: {new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
        </p>

        <div className="space-y-8">
          <section>
            <h2 className="text-xl font-semibold mb-4">1. Acceptance of Terms</h2>
            <p className="text-muted-foreground">
              By accessing and using TimePilot (&quot;the Service&quot;), you accept and agree to be
              bound by these Terms of Service. If you do not agree to these terms, please do not use the Service.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-4">2. Description of Service</h2>
            <p className="text-muted-foreground">
              TimePilot provides time zone information, world clock functionality, time conversion tools,
              and travel-related utilities. The Service is provided &quot;as is&quot; for informational purposes.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-4">3. Accuracy Disclaimer</h2>
            <p className="text-muted-foreground">
              While we strive for accuracy, time zone data, clocks, and calculations may contain errors.
              The information provided should not be relied upon for critical scheduling, medical decisions,
              or legal matters. Always verify important times with official sources.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-4">4. User Conduct</h2>
            <p className="text-muted-foreground">
              You agree not to use the Service for any unlawful purpose, attempt to gain unauthorized
              access to our systems, or interfere with the Service&apos;s operation.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-4">5. Intellectual Property</h2>
            <p className="text-muted-foreground">
              The Service, including its content, design, and functionality, is protected by copyright
              and other intellectual property laws. You may use the Service for personal, non-commercial purposes.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-4">6. Third-Party Links</h2>
            <p className="text-muted-foreground">
              The Service contains affiliate links to third-party websites. We are not responsible for
              the content or practices of these websites. Purchases made through affiliate links may earn
              us a commission at no extra cost to you.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-4">7. Limitation of Liability</h2>
            <p className="text-muted-foreground">
              TimePilot, its owners, and operators are not liable for any damages arising from the use
              of the Service, including but not limited to missed appointments, travel delays, or
              financial losses.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-4">8. Changes to Terms</h2>
            <p className="text-muted-foreground">
              We reserve the right to modify these Terms at any time. Continued use of the Service
              after changes constitutes acceptance of the new Terms.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-4">9. Governing Law</h2>
            <p className="text-muted-foreground">
              These Terms are governed by the laws of the jurisdiction in which TimePilot operates.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-4">10. Contact</h2>
            <p className="text-muted-foreground">
              Questions about these Terms may be directed to us via our{' '}
              <Link href="/contact" className="text-primary hover:underline">
                contact page
              </Link>
              .
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
