import Link from 'next/link';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Page not found',
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return <main className="mx-auto max-w-xl px-6 py-20"><p>Seal &amp; Sign</p><h1 className="my-4 font-serif text-4xl">Page not found</h1>
    <nav aria-label="Available pages" className="flex flex-wrap gap-4 underline"><Link href="/">Home</Link><Link href="/document-services">Document services</Link><Link href="/hse-consulting">HSE consulting</Link></nav></main>;
}
