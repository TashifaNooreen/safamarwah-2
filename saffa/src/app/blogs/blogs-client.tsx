'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { collection, getDocs, orderBy, query } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import type { Blog } from '@/lib/types';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Loader2, Calendar, Clock, PenLine, Search, ArrowRight } from 'lucide-react';

type BlogWithMeta = Blog & {
  publishedAt?: string | null;
  formattedDate?: string;
  excerpt?: string;
  readTimeMinutes: number;
  wordCount: number;
};

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://safamarwah.in';

const formatDate = (value?: string | null) => {
  if (!value) return 'Coming soon';
  const date = new Date(value);
  if (isNaN(date.getTime())) return value;
  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
};

const createExcerpt = (content: string, length = 220) => {
  if (!content) return '';
  const trimmed = content.replace(/\s+/g, ' ').trim();
  if (trimmed.length <= length) return trimmed;
  return `${trimmed.slice(0, length).trim()}…`;
};

const getWordCount = (content: string) => {
  if (!content) return 0;
  return content.trim().split(/\s+/).length;
};

const estimateReadTime = (wordCount: number) => {
  if (!wordCount) return 3;
  return Math.max(3, Math.ceil(wordCount / 220));
};

export function BlogsClient() {
  const [blogs, setBlogs] = useState<BlogWithMeta[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const fetchBlogs = async () => {
      try {
        const blogsQuery = query(collection(db, 'blogs'), orderBy('createdAt', 'desc'));
        const querySnapshot = await getDocs(blogsQuery);
        const blogsData = querySnapshot.docs.map((docSnap) => {
          const data = docSnap.data() as BlogWithMeta & { createdAt?: any };
          let publishedAt: string | null = null;

          if (data.createdAt?.toDate) {
            publishedAt = data.createdAt.toDate().toISOString();
          } else if (typeof data.createdAt === 'string') {
            publishedAt = data.createdAt;
          }

          const wordCount = getWordCount(data.content);

          return {
            id: docSnap.id,
            ...data,
            publishedAt,
            formattedDate: formatDate(publishedAt),
            excerpt: createExcerpt(data.content),
            wordCount,
            readTimeMinutes: estimateReadTime(wordCount),
          };
        });

        setBlogs(blogsData);
      } catch (error) {
        console.error('Failed to load blogs:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchBlogs();
  }, []);

  const filteredBlogs = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    if (!term) return blogs;
    return blogs.filter((blog) => {
      const haystack = `${blog.title} ${blog.content} ${blog.author}`.toLowerCase();
      return haystack.includes(term);
    });
  }, [blogs, searchTerm]);

  const latestUpdate = blogs[0]?.formattedDate || 'Coming soon';

  const structuredData = useMemo(() => {
    if (!filteredBlogs.length) return null;
    return {
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      itemListElement: filteredBlogs.slice(0, 10).map((blog, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        url: `${siteUrl}/blogs/${blog.id}`,
        name: blog.title,
        description: blog.excerpt,
        author: {
          '@type': 'Person',
          name: blog.author,
        },
        datePublished: blog.publishedAt,
      })),
    };
  }, [filteredBlogs]);

  return (
    <div className="bg-background text-foreground">
      {structuredData && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
      )}
      <div className="container mx-auto px-4 py-12">
        <section className="mb-12">
          <Badge className="mb-4 bg-primary/10 text-primary">Insights & Guides</Badge>
          <h1 className="text-4xl font-black tracking-tight sm:text-5xl">
            Umrah Planning Guides & Travel Intelligence
          </h1>
          <p className="mt-4 max-w-3xl text-lg text-muted-foreground">
            Actionable articles curated for first-time pilgrims, families, and group organizers.
            Use these insights to plan your Umrah with confidence before booking with SafaMarwah.
          </p>
          <div className="mt-6 grid gap-4 sm:grid-cols-3">
            <Card>
              <CardContent className="flex items-center gap-3 p-4">
                <PenLine className="h-10 w-10 text-primary" />
                <div>
                  <p className="text-sm text-muted-foreground">Published articles</p>
                  <p className="text-2xl font-semibold">{blogs.length || '0'}</p>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="flex items-center gap-3 p-4">
                <Calendar className="h-10 w-10 text-primary" />
                <div>
                  <p className="text-sm text-muted-foreground">Latest update</p>
                  <p className="text-lg font-semibold">{latestUpdate}</p>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="flex items-center gap-3 p-4">
                <Clock className="h-10 w-10 text-primary" />
                <div>
                  <p className="text-sm text-muted-foreground">New posts</p>
                  <p className="text-lg font-semibold">Every week</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </section>

        <section className="mb-10">
          <div className="flex flex-col gap-4 rounded-2xl border bg-muted/40 p-6 md:flex-row md:items-center md:justify-between">
            <div>
              <h2 className="text-2xl font-semibold">Search the knowledge base</h2>
              <p className="text-sm text-muted-foreground">
                Filter articles by topic, author, or keyword to find exactly what you need.
              </p>
            </div>
            <div className="w-full md:max-w-md">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search for visas, budgeting, accommodations…"
                  className="pl-9"
                />
              </div>
            </div>
          </div>
        </section>

        <section aria-live="polite">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <Loader2 className="h-10 w-10 animate-spin text-primary" />
              <p className="mt-4 text-muted-foreground">Curating the latest Umrah insights for you…</p>
            </div>
          ) : filteredBlogs.length === 0 ? (
            <Card className="py-16 text-center">
              <CardContent>
                <h3 className="text-2xl font-semibold">No articles match your search</h3>
                <p className="mt-2 text-muted-foreground">
                  Try using different keywords or clear the search filter to explore all guides.
                </p>
                <Button className="mt-6" variant="outline" onClick={() => setSearchTerm('')}>
                  Clear search
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-10">
              {!searchTerm && filteredBlogs[0] && (
                <Card className="overflow-hidden border-primary/30 bg-gradient-to-br from-primary/5 to-background">
                  <CardContent className="p-0">
                    <div className="grid gap-0 lg:grid-cols-[1.2fr_1fr]">
                      <div className="p-8">
                        <Badge variant="secondary" className="mb-4 bg-primary/15 text-primary">
                          Featured insight
                        </Badge>
                        <h2 className="text-3xl font-bold leading-tight">{filteredBlogs[0].title}</h2>
                        <p className="mt-4 text-base text-muted-foreground">{filteredBlogs[0].excerpt}</p>
                        <div className="mt-6 flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
                          <span>By {filteredBlogs[0].author}</span>
                          <Separator orientation="vertical" className="hidden h-4 md:inline-flex" />
                          <span>{filteredBlogs[0].formattedDate}</span>
                          <Separator orientation="vertical" className="hidden h-4 md:inline-flex" />
                          <span>{filteredBlogs[0].readTimeMinutes} min read</span>
                        </div>
                        <div className="mt-6 flex flex-wrap gap-2">
                          {(filteredBlogs[0].keywords || []).slice(0, 4).map((keyword) => (
                            <Badge key={keyword} variant="outline" className="bg-background">
                              {keyword}
                            </Badge>
                          ))}
                        </div>
                        <Button asChild size="lg" className="mt-8">
                          <Link href={`/blogs/${filteredBlogs[0].id}`} className="flex items-center">
                            Read the full guide
                            <ArrowRight className="ml-2 h-4 w-4" />
                          </Link>
                        </Button>
                      </div>
                      <div className="relative hidden min-h-[320px] lg:block">
                        <div
                          className="absolute inset-0 bg-cover bg-center"
                          style={{
                            backgroundImage: `linear-gradient(135deg, rgba(15,23,42,.85), rgba(15,23,42,.45)), url(${filteredBlogs[0].coverImage || '/images/safamarwahlogo.jpg'})`,
                          }}
                        />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}

              <div className="grid gap-6 lg:grid-cols-2">
                {(searchTerm ? filteredBlogs : filteredBlogs.slice(1)).map((blog) => (
                  <Card key={blog.id} className="flex h-full flex-col border-muted transition-shadow hover:shadow-lg">
                    <CardHeader>
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <Badge variant="secondary" className="bg-primary/15 text-primary">
                          Insight
                        </Badge>
                        <span className="text-sm text-muted-foreground">{blog.formattedDate}</span>
                      </div>
                      <CardTitle className="text-2xl">{blog.title}</CardTitle>
                      {blog.summary && <p className="text-base text-muted-foreground">{blog.summary}</p>}
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
                        <span>By {blog.author}</span>
                        <Separator orientation="vertical" className="hidden h-4 md:inline-flex" />
                        <span>{blog.readTimeMinutes} min read</span>
                        <Separator orientation="vertical" className="hidden h-4 md:inline-flex" />
                        <span>{blog.wordCount} words</span>
                      </div>
                      <p className="text-base leading-relaxed text-muted-foreground">{blog.excerpt}</p>
                      {(blog.keywords || []).length > 0 && (
                        <div className="flex flex-wrap gap-2">
                          {(blog.keywords || []).slice(0, 3).map((keyword) => (
                            <Badge key={keyword} variant="outline">
                              #{keyword.replace(/\s+/g, '')}
                            </Badge>
                          ))}
                        </div>
                      )}
                    </CardContent>
                    <CardFooter className="mt-auto flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                      <div className="text-sm text-muted-foreground">
                        Publish this URL in Google Search Console once the article is live.
                      </div>
                      <Button asChild variant="secondary">
                        <Link href={`/blogs/${blog.id}`} className="flex items-center">
                          Read full article
                          <ArrowRight className="ml-2 h-4 w-4" />
                        </Link>
                      </Button>
                    </CardFooter>
                  </Card>
                ))}
              </div>
            </div>
          )}
        </section>

        <section className="mt-16 rounded-2xl border bg-primary/5 p-8 text-center">
          <h2 className="text-3xl font-bold">Ready to turn research into action?</h2>
          <p className="mt-3 text-lg text-muted-foreground">
            Explore curated Umrah packages, speak with verified agents, and plan your pilgrimage with confidence.
          </p>
          <div className="mt-6 flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
            <Button asChild size="lg">
              <Link href="/packages">Browse Umrah Packages</Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link href="/more-info?id=51zI1Veo4d5nRXDyrKQ3">Talk to an advisor</Link>
            </Button>
          </div>
        </section>
      </div>
    </div>
  );
}

export default BlogsClient;

