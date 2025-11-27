import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeSlug from 'rehype-slug';
import rehypeAutolinkHeadings from 'rehype-autolink-headings';
import { ArrowLeft, Calendar, Clock, Link as LinkIcon } from 'lucide-react';

import type { Blog } from '@/lib/types';
import { Header } from '@/components/layout/header';
import { Footer } from '@/components/layout/footer';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';

type TocItem = {
  id: string;
  text: string;
  level: number;
};

const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
const apiKey = process.env.NEXT_PUBLIC_FIREBASE_API_KEY;
const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://safamarwah.in';

const slugify = (text: string) =>
  text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-');

const buildTableOfContents = (content: string): TocItem[] => {
  const lines = content.split('\n');
  const headings: TocItem[] = [];
  const slugCounts: Record<string, number> = {};

  lines.forEach((line) => {
    const match = line.match(/^(#{2,3})\s+(.*)/);
    if (!match) return;
    const level = match[1].length;
    const text = match[2].trim();
    let slug = slugify(text);
    if (slugCounts[slug]) {
      slugCounts[slug] += 1;
      slug = `${slug}-${slugCounts[slug]}`;
    } else {
      slugCounts[slug] = 1;
    }
    headings.push({ id: slug, text, level });
  });

  return headings;
};

const createExcerpt = (content: string, length = 150) => {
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

type FirestoreValue =
  | { stringValue: string }
  | { timestampValue: string }
  | { booleanValue: boolean }
  | { arrayValue: { values?: FirestoreValue[] } }
  | { mapValue: { fields?: Record<string, FirestoreValue> } };

const parseString = (field?: FirestoreValue): string | undefined => {
  if (!field) return undefined;
  if ('stringValue' in field) return field.stringValue;
  return undefined;
};

const parseTimestamp = (field?: FirestoreValue): string | null => {
  if (!field) return null;
  if ('timestampValue' in field) return field.timestampValue;
  if ('stringValue' in field) return field.stringValue;
  return null;
};

const parseStringArray = (field?: FirestoreValue): string[] => {
  if (!field || !('arrayValue' in field)) return [];
  return (field.arrayValue.values || []).map((value) => parseString(value) || '').filter(Boolean);
};

const fetchBlog = async (id: string): Promise<Blog | null> => {
  if (!projectId || !apiKey) return null;
  const url = `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents/blogs/${id}?key=${apiKey}`;
  const res = await fetch(url, { next: { revalidate: 300 } });
  if (!res.ok) return null;

  const doc = await res.json();
  const fields: Record<string, FirestoreValue> | undefined = doc.fields;
  if (!fields) return null;

  const title = parseString(fields.title) || 'Untitled article';
  const content = parseString(fields.content) || '';
  const author = parseString(fields.author) || 'SafaMarwah Team';
  const createdAt = parseTimestamp(fields.createdAt) || doc.createTime || null;

  return {
    id,
    title,
    content,
    author,
    createdAt,
    summary: parseString(fields.summary),
    keywords: parseStringArray(fields.keywords),
    coverImage: parseString(fields.coverImage),
    tags: parseStringArray(fields.tags),
    featured: false,
  };
};

export const revalidate = 300;

export async function generateMetadata({ params }: { params: { id: string } }): Promise<Metadata> {
  const blog = await fetchBlog(params.id);
  if (!blog) {
    return {
      title: 'Article not found | SafaMarwah Blog',
      description: 'The requested article could not be located on SafaMarwah.',
    };
  }

  const description = blog.summary || createExcerpt(blog.content, 180);
  const canonical = `${siteUrl}/blogs/${params.id}`;

  return {
    title: `${blog.title} | SafaMarwah Blog`,
    description,
    keywords: blog.keywords,
    alternates: { canonical },
    openGraph: {
      title: blog.title,
      description,
      url: canonical,
      type: 'article',
      siteName: 'SafaMarwah',
      images: blog.coverImage ? [{ url: blog.coverImage, width: 1200, height: 630, alt: blog.title }] : undefined,
      authors: [blog.author],
    },
  };
}

export default async function BlogDetailPage({ params }: { params: { id: string } }) {
  const blog = await fetchBlog(params.id);
  if (!blog) notFound();

  const tableOfContents = buildTableOfContents(blog.content);
  const wordCount = getWordCount(blog.content);
  const readTime = estimateReadTime(wordCount);
  const formattedDate = blog.createdAt
    ? new Date(blog.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })
    : undefined;
  const excerpt = createExcerpt(blog.content, 180);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Header />
      <article>
        <div className="bg-gradient-to-b from-slate-950 via-slate-900 to-background text-white">
          <div className="container mx-auto px-4 py-12">
            <div className="mb-6 flex flex-wrap items-center gap-3 text-sm text-slate-300">
              <Link href="/blogs" className="inline-flex items-center text-primary hover:underline">
                <ArrowLeft className="mr-2 h-4 w-4" />
                All articles
              </Link>
              <Separator orientation="vertical" className="hidden h-4 sm:inline-flex" />
              {formattedDate && (
                <span className="inline-flex items-center gap-1">
                  <Calendar className="h-4 w-4" />
                  {formattedDate}
                </span>
              )}
              <Separator orientation="vertical" className="hidden h-4 sm:inline-flex" />
              <span className="inline-flex items-center gap-1">
                <Clock className="h-4 w-4" />
                {readTime} min read
              </span>
            </div>
            <div className="max-w-4xl">
              <Badge className="mb-4 bg-primary/20 text-primary">Umrah Intelligence</Badge>
              <h1 className="text-4xl font-black leading-tight tracking-tight sm:text-5xl">{blog.title}</h1>
              {excerpt && <p className="mt-4 text-lg text-slate-200">{excerpt}</p>}
              <div className="mt-6 flex flex-wrap gap-3">
                {(blog.keywords || []).slice(0, 5).map((keyword) => (
                  <Badge key={keyword} variant="outline" className="border-white/40 text-white">
                    #{keyword.replace(/\s+/g, '')}
                  </Badge>
                ))}
              </div>
            </div>
          </div>
        </div>

        {blog.coverImage && (
          <div
            className="h-80 w-full bg-cover bg-center"
            style={{
              backgroundImage: `linear-gradient(135deg, rgba(15,23,42,.65), rgba(2,6,23,.2)), url(${blog.coverImage})`,
            }}
          />
        )}

        <div className="container mx-auto grid gap-10 px-4 py-12 lg:grid-cols-[1fr_280px]">
          <div className="prose prose-invert max-w-none prose-headings:font-semibold prose-p:text-muted-foreground prose-li:text-muted-foreground">
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              rehypePlugins={[
                rehypeSlug,
                [
                  rehypeAutolinkHeadings,
                  {
                    behavior: 'wrap',
                    properties: {
                      className: 'group',
                    },
                  },
                ],
              ]}
              components={{
                h2: ({ node: _node, ...props }) => (
                  <h2 {...props} className="mt-12 scroll-mt-24 text-3xl font-semibold text-foreground" />
                ),
                h3: ({ node: _node, ...props }) => (
                  <h3 {...props} className="mt-8 scroll-mt-24 text-2xl font-semibold text-foreground" />
                ),
                p: ({ node: _node, ...props }) => (
                  <p {...props} className="my-4 text-lg leading-relaxed text-muted-foreground" />
                ),
                a: ({ node: _node, ...props }) => (
                  <a
                    {...props}
                    className="inline-flex items-center text-primary underline underline-offset-4 hover:text-primary/80"
                    target={props.href?.startsWith('http') ? '_blank' : undefined}
                    rel={props.href?.startsWith('http') ? 'noopener noreferrer' : undefined}
                  />
                ),
                img: ({ node: _node, ...props }) => (
                  <figure className="my-8">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img {...props} className="w-full rounded-2xl object-cover" loading="lazy" />
                    {props.alt && (
                      <figcaption className="mt-2 text-center text-sm text-muted-foreground">{props.alt}</figcaption>
                    )}
                  </figure>
                ),
                ul: ({ node: _node, ...props }) => <ul {...props} className="list-disc pl-6 text-muted-foreground" />,
                ol: ({ node: _node, ...props }) => <ol {...props} className="list-decimal pl-6 text-muted-foreground" />,
                blockquote: ({ node: _node, ...props }) => (
                  <blockquote
                    {...props}
                    className="my-6 border-l-4 border-primary/40 bg-primary/5 p-6 text-lg italic text-primary"
                  />
                ),
              }}
            >
              {blog.content}
            </ReactMarkdown>

            <div className="mt-12 rounded-2xl border bg-muted/30 p-8">
              <h3 className="text-2xl font-semibold">Plan your Umrah next steps</h3>
              <p className="mt-2 text-lg text-muted-foreground">
                Ready to turn this guidance into action? Explore curated packages or speak directly with a SafaMarwah advisor.
              </p>
              <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                <Button asChild size="lg">
                  <Link href="/packages">Browse Packages</Link>
                </Button>
                <Button asChild size="lg" variant="outline">
                  <Link href="/chat">Chat with an Advisor</Link>
                </Button>
              </div>
            </div>
          </div>

          <aside className="space-y-6">
            {tableOfContents.length > 0 && (
              <div className="sticky top-24 rounded-2xl border bg-muted/30 p-5">
                <h4 className="text-sm font-semibold uppercase tracking-[0.3em] text-muted-foreground">On this page</h4>
                <nav className="mt-4 space-y-2 text-sm">
                  {tableOfContents.map((item) => (
                    <a
                      key={item.id}
                      href={`#${item.id}`}
                      className={`flex items-center gap-2 text-muted-foreground transition hover:text-foreground ${
                        item.level === 3 ? 'pl-4 text-xs' : ''
                      }`}
                    >
                      <LinkIcon className="h-3.5 w-3.5 text-primary" />
                      {item.text}
                    </a>
                  ))}
                </nav>
              </div>
            )}

            <div className="rounded-2xl border bg-primary/5 p-6">
              <h4 className="text-lg font-semibold">Need custom guidance?</h4>
              <p className="mt-2 text-sm text-muted-foreground">
                Share this article with your group via Google Search Console, newsletters, or WhatsApp for collective planning.
              </p>
              <Button asChild className="mt-4 w-full">
                <Link href={`${siteUrl}/blogs/${blog.id}`}>Copy article URL</Link>
              </Button>
            </div>
          </aside>
        </div>
      </article>
      <Footer />
    </div>
  );
}

