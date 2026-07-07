import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Disclaimer - TimePilot',
  description: 'TimePilot disclaimer - important information about accuracy and usage.',
};

export default function DisclaimerPage() {
  return (
    <div className="container mx-auto px-4 py-12">
      <div className="max-w-3xl mx-auto">
        <h1 className="text-3xl font-bold mb-8">Disclaimer</h1>

        <p className="text-muted-foreground mb-8">
          Last updated: {new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
        </p>

        <div className="space-y-8">
          <section>
            <h2 className="text-xl font-semibold mb-4">General Information</h2>
            <p className="text-muted-foreground">
              The information on TimePilot is provided for general informational purposes only.
              While we strive for accuracy, we make no representations or warranties about the
              completeness, accuracy, reliability, or suitability of the information.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-4">Time Zone Data</h2>
            <p className="text-muted-foreground">
              Time zone rules, daylight saving time dates, and UTC offsets are based on publicly
              available data. These rules may change, and some data may be outdated or incorrect.
              The live clocks depend on your device&apos;s time and timezone settings.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-4">Not Professional Advice</h2>
            <p className="text-muted-foreground">
              TimePilot does not provide medical, legal, or professional advice. Information
              about jet lag recovery is for general guidance only. Consult healthcare professionals
              for travel-related health concerns.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-4">Travel Information</h2>
            <p className="text-muted-foreground">
              Travel information, airport codes, and related data may change. Always verify
              flight times, schedules, and arrangements with airlines and booking platforms directly.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-4">External Links</h2>
            <p className="text-muted-foreground">
              TimePilot contains links to external websites. We are not responsible for the
              content, privacy practices, or availability of these sites.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-4">Limitation of Liability</h2>
            <p className="text-muted-foreground">
              TimePilot, its owners, and operators shall not be liable for any direct, indirect,
              incidental, or consequential damages arising from the use of this website or the
              information provided herein.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-4">No Guarantee</h2>
            <p className="text-muted-foreground">
              We do not guarantee that the Service will be error-free, uninterrupted, or free
              of viruses or other harmful components.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-4">Your Responsibility</h2>
            <p className="text-muted-foreground">
              You are responsible for verifying any information obtained from TimePilot before
              making decisions based on it. Use the Service at your own risk.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
