'use client';

import { Header } from '@/components/layout/header';
import { Footer } from '@/components/layout/footer';
import { Button } from '@/components/ui/button';

export default function AboutPage() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Header />
      <main className="flex-1 container py-8">
        <h1 className="text-4xl font-bold mb-4">About SafaMarwah</h1>
        <p className="text-lg text-muted-foreground mb-8">
          SafaMarwah is a platform dedicated to providing a seamless and enriching experience for pilgrims on their sacred journey of Umrah and Hajj. We are committed to offering the best packages and services to ensure a memorable and spiritually fulfilling pilgrimage.
        </p>

        <h2 className="text-3xl font-bold mb-4">Our Mission</h2>
        <p className="text-lg text-muted-foreground mb-8">
          Our mission is to simplify the process of planning and booking for Umrah and Hajj. We aim to provide transparency, convenience, and exceptional customer service to our users. We believe that every pilgrim deserves a hassle-free and memorable journey, and we are here to make that a reality.
        </p>

        <h2 className="text-3xl font-bold mb-4">Our Story</h2>
        <p className="text-lg text-muted-foreground mb-8">
          SafaMarwah was founded with the vision of creating a one-stop platform for all pilgrimage needs. Our team is passionate about travel and technology, and we are dedicated to leveraging innovation to enhance the pilgrimage experience.
        </p>
        
        <h2 className="text-3xl font-bold mb-4">Useful Links</h2>
        <ul className="list-disc list-inside text-lg text-muted-foreground mb-8">
            <li><a href="https://en.wikipedia.org/wiki/Umrah" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">Learn more about Umrah</a></li>
            <li><a href="https://en.wikipedia.org/wiki/Hajj" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">Learn more about Hajj</a></li>
        </ul>

        <div className="mt-12 rounded-2xl border bg-muted/30 p-8">
          <div className="lg:flex lg:items-center lg:justify-between">
            <div>
              <h2 className="text-3xl font-bold mb-3">From the SafaMarwah Journal</h2>
              <p className="text-lg text-muted-foreground max-w-2xl">
                Explore in-depth Umrah planning guides, spiritual preparation tips, and real traveler stories curated by our team.
                Visit the blog to stay informed before you embark on your journey.
              </p>
            </div>
            <Button asChild size="lg" className="mt-6 lg:mt-0">
              <a href="/blogs">Visit the Blog</a>
            </Button>
          </div>
        </div>

      </main>
      <Footer />
    </div>
  );
}
