import { Metadata } from 'next';
import Link from 'next/link';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  Globe,
  Clock,
  Users,
  Plane,
  Target,
  Heart,
  Shield,
  Zap,
} from 'lucide-react';

export const metadata: Metadata = {
  title: 'About TimePilot - Global Time Zone Platform',
  description:
    'Learn about TimePilot, the smart global time and travel planning platform trusted by travelers and remote teams worldwide.',
};

const features = [
  {
    icon: Clock,
    title: 'Accurate Time Data',
    description:
      'Real-time clocks for thousands of cities with precise timezone information.',
  },
  {
    icon: Users,
    title: 'Built for Teams',
    description:
      'Tools designed for remote teams working across multiple time zones.',
  },
  {
    icon: Plane,
    title: 'Travel Intelligence',
    description:
      'Jet lag calculators, arrival time tools, and travel planning resources.',
  },
  {
    icon: Shield,
    title: 'Privacy First',
    description:
      'No accounts required. Your searches stay private. We respect your data.',
  },
  {
    icon: Zap,
    title: 'Lightning Fast',
    description:
      'Optimized for speed with instant results and minimal load times.',
  },
  {
    icon: Globe,
    title: 'Global Coverage',
    description:
      'Comprehensive timezone data for cities, regions, and countries worldwide.',
  },
];

export default function AboutPage() {
  return (
    <div className="container mx-auto px-4 py-12">
      {/* Hero */}
      <div className="max-w-3xl mx-auto text-center mb-16">
        <Globe className="h-16 w-16 text-primary mx-auto mb-6" />
        <h1 className="text-3xl sm:text-4xl font-bold mb-6">About TimePilot</h1>
        <p className="text-xl text-muted-foreground leading-relaxed">
          TimePilot is the smart global time and travel planning platform designed
          for travelers, remote teams, and anyone who needs accurate time information
          across time zones.
        </p>
      </div>

      {/* Mission */}
      <div className="max-w-3xl mx-auto mb-16">
        <Card className="bg-primary/5 border-primary/20">
          <CardContent className="pt-8">
            <div className="flex items-start gap-4">
              <Target className="h-8 w-8 text-primary flex-shrink-0 mt-1" />
              <div>
                <h2 className="text-2xl font-bold mb-4">Our Mission</h2>
                <p className="text-muted-foreground leading-relaxed">
                  We believe that managing time across the globe should be simple,
                  accurate, and useful. Whether you&apos;re scheduling a meeting with
                  colleagues in Tokyo, planning a flight from London to Dubai, or
                  wondering what time it is in Sydney right now, TimePilot provides
                  the tools you need with the precision you can trust.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Features */}
      <div className="max-w-4xl mx-auto mb-16">
        <h2 className="text-2xl font-bold text-center mb-8">What We Offer</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature) => (
            <Card key={feature.title}>
              <CardContent className="pt-6">
                <feature.icon className="h-8 w-8 text-primary mb-4" />
                <h3 className="font-semibold mb-2">{feature.title}</h3>
                <p className="text-sm text-muted-foreground">
                  {feature.description}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Who Uses TimePilot */}
      <div className="max-w-3xl mx-auto mb-16">
        <h2 className="text-2xl font-bold text-center mb-8">Who Uses TimePilot</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {[
            'Remote teams scheduling meetings',
            'Business travelers planning trips',
            'Digital nomads working across time zones',
            'Event organizers coordinating global events',
            'Travel agencies booking flights',
            'Virtual assistants managing calendars',
            'Airlines and travel platforms',
            'International call centers',
          ].map((use) => (
            <div key={use} className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
              <Heart className="h-4 w-4 text-primary" />
              <span className="text-sm">{use}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Technology */}
      <div className="max-w-3xl mx-auto mb-16">
        <h2 className="text-2xl font-bold text-center mb-8">Built with Modern Technology</h2>
        <p className="text-center text-muted-foreground mb-8">
          TimePilot is built using the latest web technologies for speed, reliability, and accessibility.
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          {['Next.js 15', 'TypeScript', 'Tailwind CSS', 'Vercel', 'Edge Computing'].map((tech) => (
            <span
              key={tech}
              className="px-4 py-2 rounded-full bg-muted text-sm font-medium"
            >
              {tech}
            </span>
          ))}
        </div>
      </div>

      {/* CTA */}
      <div className="max-w-xl mx-auto text-center">
        <h2 className="text-2xl font-bold mb-4">Try TimePilot Today</h2>
        <p className="text-muted-foreground mb-6">
          Start using our free tools to manage time across the globe.
        </p>
        <div className="flex gap-4 justify-center">
          <Button asChild>
            <Link href="/clock">World Clock</Link>
          </Button>
          <Button variant="outline" asChild>
            <Link href="/time-converter">Time Converter</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
