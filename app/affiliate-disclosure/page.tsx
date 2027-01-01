import { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Affiliate Disclosure',
  description: 'TimePilot\'s affiliate disclosure - how we earn commissions from partner links.',
};

export default function AffiliateDisclosurePage() {
  return (
    <div className="container mx-auto px-4 py-12">
      <div className="max-w-3xl mx-auto">
        <h1 className="text-3xl font-bold mb-8">Affiliate Disclosure</h1>

        <p className="text-muted-foreground mb-8">
          Last updated: January 2027
        </p>

        <div className="space-y-6">
          <section className="rounded-lg border border-border bg-muted/40 p-5">
            <p className="text-sm font-medium text-foreground">
              As an Amazon Associate I earn from qualifying purchases.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-4">What This Means</h2>
            <p className="text-muted-foreground">
              TimePilot participates in affiliate marketing programs. This means we may earn
              commissions from purchases made through links on our website at no additional cost to you.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-4">How It Works</h2>
            <p className="text-muted-foreground">
              When you click a link on TimePilot and make a purchase, we may receive a small
              percentage of the sale. This helps support our work in providing free, accurate
              time zone information.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-4">Our Affiliate Partners</h2>
            <p className="text-muted-foreground mb-4">We partner with:</p>
            <ul className="list-disc pl-6 space-y-2 text-muted-foreground">
              <li>
                <strong>Amazon Associates:</strong> For travel products, jet lag aids, and accessories
              </li>
              <li>
                <strong>Expedia:</strong> For flights and hotels
              </li>
              <li>
                <strong>Viator:</strong> For tours and activities
              </li>
              <li>
                <strong>Villiers:</strong> For private jet charters
              </li>
              <li>
                <strong>Kiwi:</strong> For flights and transfers
              </li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-4">Our Commitment</h2>
            <ul className="list-disc pl-6 space-y-2 text-muted-foreground">
              <li>
                We only recommend products and services we believe provide value to our users
              </li>
              <li>
                Affiliate relationships do not influence our recommendations
              </li>
              <li>
                We clearly disclose affiliate relationships and maintain this disclosure page
              </li>
              <li>
                You are never required to use affiliate links
              </li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-4">Your Support</h2>
            <p className="text-muted-foreground">
              If you find TimePilot useful and make travel purchases, using our links helps
              keep our tools free and accurate. We appreciate your support.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-4">Questions?</h2>
            <p className="text-muted-foreground">
              If you have questions about our affiliate relationships, please{' '}
              <Link href="/contact" className="text-primary hover:underline">
                contact us
              </Link>
              .
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
