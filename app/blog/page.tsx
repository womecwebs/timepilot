import { Metadata } from 'next';
import { blogPosts, blogCategories } from '@/lib/blog-content';
import { BlogListClient } from '@/components/blog-list-client';

export const metadata: Metadata = {
  title: 'Blog',
  description:
    'Travel tips, time zone guides, remote work advice, and jet lag recovery strategies from TimePilot.',
};

export default function BlogPage() {
  return (
    <div className="container mx-auto px-4 py-12">
      <div className="max-w-3xl mx-auto text-center mb-12">
        <h1 className="text-3xl sm:text-4xl font-bold mb-4">TimePilot Blog</h1>
        <p className="text-lg text-muted-foreground">
          Tips, guides, and insights for travelers, remote teams, and global business.
        </p>
      </div>

      <BlogListClient posts={blogPosts} categories={blogCategories} />

      <div className="text-center mt-12">
        <p className="text-muted-foreground">
          More practical guides on global scheduling and travel are added regularly.
        </p>
      </div>
    </div>
  );
}
