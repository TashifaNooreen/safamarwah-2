import type { Metadata } from 'next';
import { Suspense } from 'react';
import BlogsClient from './blogs-client';

export const metadata: Metadata = {
  title: 'SafaMarwah Blog | Umrah Planning Guides & Travel Intelligence',
  description:
    'Read expert-written Umrah travel guides, budgeting tips, visa updates, and spiritual preparation advice curated by SafaMarwah to help you plan a meaningful pilgrimage.',
  keywords: [
    'Umrah blog',
    'Umrah packages tips',
    'Hajj and Umrah guidance',
    'SafaMarwah insights',
    'Umrah travel planning',
  ],
  alternates: {
    canonical: 'https://safamarwah.in/blogs',
  },
  openGraph: {
    title: 'SafaMarwah Blog | Umrah Planning Guides & Travel Intelligence',
    description:
      'Stay informed with Umrah planning guides, budgeting advice, and real pilgrim stories from SafaMarwah travel experts.',
    url: 'https://safamarwah.in/blogs',
    siteName: 'SafaMarwah',
    type: 'website',
  },
};

export default function BlogsPage() {
  return (
    <Suspense fallback={<div className="min-h-[60vh] bg-background" />}>
      <BlogsClient />
    </Suspense>
  );
}

