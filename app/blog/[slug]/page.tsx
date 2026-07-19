import { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft, Calendar, Clock, User, Share2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { generateArticleSchema } from '@/lib/seo-config';

interface Props {
  params: Promise<{ slug: string }>;
}

const blogPosts: Record<string, {
  title: string;
  excerpt: string;
  category: string;
  author: string;
  date: string;
  readTime: string;
  content: string;
}> = {
  'how-to-beat-jet-lag-guide': {
    title: 'How to Beat Jet Lag: A Complete Guide',
    excerpt: 'Discover proven strategies to minimize jet lag when traveling across time zones.',
    category: 'Jet Lag',
    author: 'TimePilot Team',
    date: '2024-01-15',
    readTime: '8 min',
    content: `
## Understanding Jet Lag

Jet lag occurs when your body's internal clock (circadian rhythm) is disrupted by crossing multiple time zones quickly. The more time zones you cross, the more severe the jet lag symptoms can be.

Common symptoms include:
- Fatigue and exhaustion
- Difficulty sleeping at night
- Trouble concentrating
- Digestive issues
- Mood changes

## Before You Travel

Preparation is key to minimizing jet lag:

1. **Adjust your sleep schedule gradually**: Start shifting your bedtime by 30-60 minutes each day a few days before your flight.

2. **Stay hydrated**: Drink plenty of water in the days leading up to your flight.

3. **Get enough rest**: Being well-rested before travel helps your body cope better.

4. **Choose flights strategically**: If possible, arrive at your destination in the evening.

## During the Flight

1. **Stay hydrated**: Airplane air is dry. Drink water frequently.

2. **Move around**: Get up and stretch every hour to improve circulation.

3. **Adjust your watch**: Set your watch to destination time to mentally prepare.

4. **Limit caffeine and alcohol**: Both can disrupt sleep and hydration.

5. **Sleep wisely**: If it's night at your destination, try to sleep on the plane.

## After Arrival

1. **Get sunlight**: Natural light helps reset your internal clock. If traveling east, get morning light. If traveling west, get evening light.

2. **Stay active**: Light exercise can help, but avoid intense workouts close to bedtime.

3. **Adapt to local meals**: Eat at local meal times to help your body adjust.

4. **Take short naps**: Limit naps to 20-30 minutes to avoid disrupting night sleep.

5. **Consider melatonin**: Consult your doctor about melatonin supplements for sleep adjustment.

## Recovery Timeline

The general rule is one day per time zone crossed. However:
- Westward travel is typically easier (easier to stay up later than go to bed early)
- Younger people often adjust faster
- Regular exercisers may recover more quickly

## Conclusion

While jet lag can't be entirely avoided when crossing many time zones, these strategies can significantly reduce its impact and help you enjoy your destination sooner.
    `,
  },
  'best-tools-for-remote-teams': {
    title: 'Best Tools for Remote Teams Working Across Time Zones',
    excerpt: 'A comprehensive guide to tools and strategies for managing remote teams.',
    category: 'Remote Work',
    author: 'TimePilot Team',
    date: '2024-01-10',
    readTime: '6 min',
    content: `
## The Challenge of Time Zone Management

Managing remote teams across multiple time zones requires the right tools and intentional processes. Here's our guide to staying connected and productive.

## Scheduling Tools

**TimePilot Meeting Planner**: Find overlapping working hours instantly. Add your team members' cities to see when everyone can meet.

**World Time Buddy**: Visual comparison of time zones for scheduling.

**Calendly**: Automated scheduling that respects everyone's availability zones.

## Communication Strategies

1. **Async by default, sync by design**: Default to asynchronous communication (Slack, email) and save synchronous meetings for discussions that truly require real-time collaboration.

2. **Overlap hours**: Identify 2-4 hours when most team members are awake and available for meetings.

3. **Rotating meeting times**: Rotate who has to wake up early or stay late for recurring meetings.

4. **Record meetings**: For teams in very different time zones, record key meetings so colleagues can watch later.

## Documentation Tools

- Notion: Create a single source of truth for your team
- Loom: Record video explanations for async viewing
- Coda: Build documents that function like apps

## Best Practices

1. Share your timezone and working hours in your team profile
2. Always include timezone in meeting invites (e.g., "3 PM EST / 8 PM GMT")
3. Use 24-hour format to avoid AM/PM confusion
4. Respect non-working hours - avoid expecting immediate responses at night
    `,
  },
};

export async function generateStaticParams() {
  return Object.keys(blogPosts).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const resolvedParams = await params;
  const post = blogPosts[resolvedParams.slug];

  if (!post) return {};

  return {
    title: post.title,
    description: post.excerpt,
    alternates: { canonical: `/blog/${resolvedParams.slug}` },
    openGraph: {
      title: post.title,
      description: post.excerpt,
      type: 'article',
      publishedTime: post.date,
      authors: [post.author],
    },
  };
}

export default async function BlogPostPage({ params }: Props) {
  const resolvedParams = await params;
  const post = blogPosts[resolvedParams.slug];

  if (!post) {
    return (
      <div className="container mx-auto px-4 py-12 text-center">
        <h1 className="text-2xl font-bold">Article not found</h1>
        <Link href="/blog" className="text-primary hover:underline mt-4 inline-block">
          Back to blog
        </Link>
      </div>
    );
  }

  const articleSchema = generateArticleSchema(
    post.title,
    post.excerpt,
    post.date,
    post.date,
    `https://timepilots.netlify.app/blog/${resolvedParams.slug}`
  );

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }}
      />

      <div className="container mx-auto px-4 py-12">
        {/* Back link */}
        <Link
          href="/blog"
          className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground mb-8"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to blog
        </Link>

        <article className="max-w-3xl mx-auto">
          {/* Header */}
          <header className="mb-8">
            <Badge variant="secondary" className="mb-4">
              {post.category}
            </Badge>
            <h1 className="text-3xl sm:text-4xl font-bold mb-4">{post.title}</h1>
            <p className="text-xl text-muted-foreground mb-4">{post.excerpt}</p>
            <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
              <div className="flex items-center gap-1">
                <User className="h-4 w-4" />
                {post.author}
              </div>
              <div className="flex items-center gap-1">
                <Calendar className="h-4 w-4" />
                {new Date(post.date).toLocaleDateString('en-US', {
                  month: 'long',
                  day: 'numeric',
                  year: 'numeric',
                })}
              </div>
              <div className="flex items-center gap-1">
                <Clock className="h-4 w-4" />
                {post.readTime} read
              </div>
            </div>
          </header>

          {/* Content */}
          <div className="prose prose-gray dark:prose-invert max-w-none">
            <div dangerouslySetInnerHTML={{ __html: post.content.replace(/\n/g, '<br/>').replace(/## /g, '<h2>').replace(/\n<h2>/g, '</p><h2>').replace(/- /g, '<li>') }} />
          </div>

          {/* Share */}
          <Card className="mt-12">
            <CardContent className="pt-6 flex items-center justify-between">
              <span className="text-muted-foreground">Found this helpful?</span>
              <Button variant="outline">
                <Share2 className="h-4 w-4 mr-2" />
                Share
              </Button>
            </CardContent>
          </Card>

          {/* Related Tools */}
          <div className="mt-12">
            <h3 className="text-xl font-bold mb-4">Related Tools</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Link href="/jet-lag-calculator">
                <Button variant="outline" className="w-full justify-start">
                  Jet Lag Calculator
                </Button>
              </Link>
              <Link href="/meeting-planner">
                <Button variant="outline" className="w-full justify-start">
                  Meeting Planner
                </Button>
              </Link>
            </div>
          </div>
        </article>
      </div>
    </>
  );
}
