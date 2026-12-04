import type { Metadata } from "next";
import { Inter, Archivo } from "next/font/google";
import Script from "next/script";
import "./globals.css";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { StickyMobileBar } from "@/components/layout/StickyMobileBar";
import { buildLocalBusinessSchema } from "@/lib/schema";
import { siteConfig } from "@/data/siteConfig";
import { ChatBubbleWidget } from "@/components/ChatBubbleWidget";
import { CookieConsent } from "@/components/CookieConsent";
import { RevealObserver } from "@/components/motion/RevealObserver";
import { PhoneTapTracker } from "@/components/PhoneTapTracker";

const tagId = process.env.NEXT_PUBLIC_GOOGLE_TAG_ID;
const recaptchaSiteKey = process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY;

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
  preload: true,
});

const archivo = Archivo({
  subsets: ["latin"],
  variable: "--font-archivo",
  display: "swap",
  weight: ["700", "800", "900"],
});

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: "True Star Contracting LLC | Demolition & Asbestos Removal NJ",
    template: "%s | True Star Contracting LLC",
  },
  description:
    "Licensed demolition, asbestos removal & mold remediation in North Jersey. 25+ years, 60 towns served. Call (908) 402-0192 for a free estimate. Fully insured.",
  // og:url and the canonical are set per page (src/lib/metadata.ts), never inherited from here.
  openGraph: {
    type: "website",
    locale: "en_US",
    siteName: siteConfig.name,
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const schema = buildLocalBusinessSchema();

  return (
    <html lang="en" className={`${inter.variable} ${archivo.variable}`}>
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
        />
      </head>
      <body className="bg-[var(--paper)] text-[var(--ink)]">
        {tagId && (
          <>
            <Script
              src={`https://www.googletagmanager.com/gtag/js?id=${tagId}`}
              strategy="afterInteractive"
            />
            <Script id="google-tag" strategy="afterInteractive">
              {`
                window.dataLayer = window.dataLayer || [];
                function gtag(){dataLayer.push(arguments);}
                // Consent Mode: no analytics or ad cookies until the visitor accepts.
                var c = null; try { c = localStorage.getItem('ts-consent'); } catch (e) {}
                gtag('consent', 'default', {
                  analytics_storage: c === 'granted' ? 'granted' : 'denied',
                  ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied'
                });
                gtag('js', new Date());
                gtag('config', '${tagId}');
              `}
            </Script>
          </>
        )}
        {recaptchaSiteKey && (
          <Script
            src={`https://www.google.com/recaptcha/api.js?render=${recaptchaSiteKey}`}
            strategy="afterInteractive"
          />
        )}
        <a href="#main-content" className="skip-to-content">
          Skip to main content
        </a>
        <Header />
        <main id="main-content" className="lg:mt-0">
          {children}
        </main>
        <Footer />
        <StickyMobileBar />
        <ChatBubbleWidget />
        <PhoneTapTracker />
        <RevealObserver />
        {tagId && <CookieConsent />}
      </body>
    </html>
  );
}
