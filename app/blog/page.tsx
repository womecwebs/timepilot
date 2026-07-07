import { Metadata } from 'next';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Calendar, Clock, User, ArrowRight } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Blog - TimePilot',
  description:
    'Travel tips, time zone guides, remote work advice, and jet lag recovery strategies from TimePilot.',
};

const blogPosts = [
  {
    slug: 'how-to-beat-jet-lag-guide',
    title: 'How to Beat Jet Lag: A Complete Guide',
    excerpt:
      'Discover proven strategies to minimize jet lag when traveling across time zones, including pre-travel preparation, in-flight tips, and post-arrival recovery techniques.',
    category: 'Jet Lag',
    author: 'TimePilot Team',
    date: '2024-01-15',
    readTime: '8 min',
  },
  {
    slug: 'best-tools-for-remote-teams',
    title: 'Best Tools for Remote Teams Working Across Time Zones',
    excerpt:
      'A comprehensive guide to tools and strategies for managing remote teams across multiple time zones, from scheduling software to communication best practices.',
    category: 'Remote Work',
    author: 'TimePilot Team',
    date: '2024-01-10',
    readTime: '6 min',
  },
  {
    slug: 'understanding-daylight-saving-time',
    title: 'Understanding Daylight Saving Time Around the World',
    excerpt:
      'A breakdown of when and why countries observe daylight saving time, and how it affects global scheduling and travel planning.',
    category: 'Time Zones',
    author: 'TimePilot Team',
    date: '2024-01-05',
    readTime: '5 min',
  },
  {
    slug: 'scheduling-meetings-across-zones',
    title: 'How to Schedule Meetings Across Time Zones Efficiently',
    excerpt:
      'Practical tips for finding meeting times that work for global teams, including tools to use and common pitfalls to avoid.',
    category: 'Meeting Planning',
    author: 'TimePilot Team',
    date: '2024-01-01',
    readTime: '7 min',
  },
  {
    slug: 'digital-nomad-time-zone-tips',
    title: 'Time Zone Tips for Digital Nomads',
    excerpt:
      'How to manage your schedule and stay productive while traveling across multiple time zones as a digital nomad.',
    category: 'Digital Nomad',
    author: 'TimePilot Team',
    date: '2023-12-28',
    readTime: '6 min',
  },
  {
    slug: 'world-time-zones-explained',
    title: 'World Time Zones Explained Simply',
    excerpt:
      'A beginner-friendly guide to understanding how time zones work, why they exist, and how to calculate time differences.',
    category: 'Time Zones',
    author: 'TimePilot Team',
    date: '2023-12-20',
    readTime: '5 min',
  },
];

const categories = [
  'All',
  'Time Zones',
  'Jet Lag',
  'Remote Work',
  'Meeting Planning',
  'Digital Nomad',
];

export default function BlogPage() {
  return (
    <div className="container mx-auto px-4 py-12">
      {/* Header */}
      <div className="max-w-3xl mx-auto text-center mb-12">
        <h1 className="text-3xl sm:text-4xl font-bold mb-4">TimePilot Blog</h1>
        <p className="text-lg text-muted-foreground">
          Tips, guides, and insights for travelers, remote teams, and global business.
        </p>
      </div>

      {/* Categories */}
      <div className="max-w-3xl mx-auto mb-8">
        <div className="flex flex-wrap gap-2 justify-center">
          {categories.map((cat) => (
            <Badge
              key={cat}
              variant={cat === 'All' ? 'default' : 'outline'}
              className="cursor-pointer hover:bg-primary hover:text-primary-foreground"
            >
              {cat}
            </Badge>
          ))}
        </div>
      </div>

      {/* Posts Grid */}
      <div className="max-w-5xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {blogPosts.map((post) => (
            <Link key={post.slug} href={`/blog/${post.slug}`}>
              <Card className="h-full hover:border-primary/50 hover:shadow-lg transition-all">
                <CardHeader>
                  <div className="flex items-center gap-2 mb-2">
                    <Badge variant="secondary">{post.category}</Badge>
                  </div>
                  <CardTitle className="line-clamp-2">{post.title}</CardTitle>
                  <CardDescription className="line-clamp-2">
                    {post.excerpt}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center gap-4 text-sm text-muted-foreground">
                    <div className="flex items-center gap-1">
                      <User className="h-4 w-4" />
                      {post.author}
                    </div>
                    <div className="flex items-center gap-1">
                      <Calendar className="h-4 w-4" />
                      {new Date(post.date).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      })}
                    </div>
                    <div className="flex items-center gap-1">
                      <Clock className="h-4 w-4" />
                      {post.readTime}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </div>

      {/* Load More */}
      <div className="text-center mt-12">
        <p className="text-muted-foreground">
          More articles coming soon. Check back for updates!
        </p>
      </div>
    </div>
  );
}
