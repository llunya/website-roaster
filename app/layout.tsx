import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Website Roaster | AI-Powered UI/UX Design Critic',
  description: 'Get brutally honest, AI-powered design feedback on your website. Upload a screenshot or paste a URL and let our witty personas roast your UI/UX.',
  keywords: ['website review', 'UI critique', 'UX feedback', 'design roast', 'AI feedback', 'website analysis'],
  authors: [{ name: 'Website Roaster' }],
  openGraph: {
    title: 'Website Roaster | AI-Powered UI/UX Design Critic',
    description: 'Get brutally honest, AI-powered design feedback on your website.',
    type: 'website',
    siteName: 'Website Roaster',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Website Roaster | AI-Powered UI/UX Design Critic',
    description: 'Get brutally honest, AI-powered design feedback on your website.',
  },
  robots: {
    index: true,
    follow: true,
  },
};

export const viewport = {
  themeColor: '#08080a',
  width: 'device-width' as const,
  initialScale: 1,
  maximumScale: 5,
};

export default function RootLayout({children}: {children: React.ReactNode}) {
  return (
    <html lang="en" className="scroll-smooth">
      <head>
        <link rel="icon" href="/favicon.ico" sizes="any" />
      </head>
      <body suppressHydrationWarning className="antialiased">{children}</body>
    </html>
  );
}
