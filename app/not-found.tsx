import Link from 'next/link';
import { Clock, Compass, Home, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function NotFound() {
  return (
    <div className="container mx-auto px-4 py-20 text-center max-w-2xl">
      <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 mb-6">
        <Compass className="h-8 w-8 text-primary" />
      </div>
      <p className="text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-2">
        Error 404
      </p>
      <h1 className="text-3xl sm:text-4xl font-bold mb-4">
        Page Not Found
      </h1>
      <p className="text-muted-foreground mb-8">
        The page or city pair you requested does not exist or is not currently available.
        Explore our world clock, converter, or meeting planner below.
      </p>
      <div className="flex flex-wrap justify-center gap-3">
        <Button asChild>
          <Link href="/">
            <Home className="mr-2 h-4 w-4" />
            Homepage
          </Link>
        </Button>
        <Button variant="outline" asChild>
          <Link href="/clock">
            <Clock className="mr-2 h-4 w-4" />
            World Clock
          </Link>
        </Button>
        <Button variant="outline" asChild>
          <Link href="/time-converter">
            <Search className="mr-2 h-4 w-4" />
            Time Converter
          </Link>
        </Button>
      </div>
    </div>
  );
}
