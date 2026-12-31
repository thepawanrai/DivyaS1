import type { Metadata, Viewport } from 'next';
import { Inter, Playfair_Display } from 'next/font/google';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  display: 'swap',
  variable: '--font-inter',
});

const playfairDisplay = Playfair_Display({
  subsets: ['latin'],
  weight: ['600', '700', '800'],
  display: 'swap',
  variable: '--font-playfair-display',
});

export const viewport: Viewport = {
  themeColor: '#FFFFFF',
};

export const metadata: Metadata = {
  title: 'DivyaShakti Occult Sciences – Discover the Divine Power',
  description:
    'Explore ancient wisdom, rare occult modalities, live masterclasses, and structured spiritual learning programs with DivyaShakti Occult Sciences, Delhi, India.',
  icons: {
    icon: '/assets/images/divyashakti-favicon.png',
    apple: '/assets/images/divyashakti-favicon.png',
  },
  openGraph: {
    title: 'DivyaShakti Occult Sciences – Discover the Divine Power',
    description:
      'A dedicated Occult Sciences learning platform bringing together rare, specialised and authentic modalities through live mentor-led online programs.',
    type: 'website',
    siteName: 'DivyaShakti Occult Sciences',
    images: ['/assets/images/divyashakti-social-logo.png'],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'DivyaShakti Occult Sciences – Discover the Divine Power',
    description:
      'Ancient Wisdom. Rare Modalities. Modern Learning. Explore specialised Occult Sciences programs and live workshops with DivyaShakti.',
    images: ['/assets/images/divyashakti-social-logo.png'],
  },
};

const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'EducationalOrganization',
  name: 'DivyaShakti Occult Sciences',
  description:
    'A dedicated Occult Sciences learning platform bringing together rare, specialised and authentic Occult Modalities from different traditions.',
  slogan: 'Discover the Divine Power.',
  address: {
    '@type': 'PostalAddress',
    addressLocality: 'Delhi',
    addressCountry: 'IN',
  },
  sameAs: [
    'https://www.facebook.com/discoverdivyashakti/',
    'https://www.instagram.com/discoverdivyashakti/',
    'https://www.youtube.com/@DiscoverDivyaShakti',
  ],
};

const themeBootstrapScript = `(function(){try{var t=localStorage.getItem('ds-theme-v2');document.documentElement.setAttribute('data-theme',t==='dark'?'dark':'light');}catch(e){document.documentElement.setAttribute('data-theme','light');}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      data-theme="light"
      className={`${inter.variable} ${playfairDisplay.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeBootstrapScript }} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body className="gow-body" suppressHydrationWarning>
        {children}
      </body>
    </html>
  );
}
