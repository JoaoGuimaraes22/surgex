import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "../globals.css";
import { i18n } from "@/i18n-config";
import { getDictionary, hasLocale } from "./dictionaries";
import { notFound } from "next/navigation";
import { Analytics } from "@vercel/analytics/next";
import { ContactTracking } from "./_components/contact-tracking";
import { SITE_URL, ogLocale, bcp47Locale, schemaIds } from "./_lib/seo";
import JsonLd from "./_components/json-ld";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const jetbrains = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin"],
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export async function generateStaticParams() {
  return i18n.locales.map((lang) => ({ lang }));
}

export async function generateMetadata({ params }: LayoutProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;

  if (!hasLocale(lang)) return {};

  const dict = await getDictionary(lang);
  const { title, description, name } = dict.metadata;

  return {
    title,
    description,
    alternates: {
      canonical: `${SITE_URL}/${lang}`,
      languages: {
        ...Object.fromEntries(i18n.locales.map((l) => [l, `${SITE_URL}/${l}`])),
        "x-default": `${SITE_URL}/${i18n.defaultLocale}`,
      },
    },
    openGraph: {
      title,
      description,
      url: `${SITE_URL}/${lang}`,
      siteName: name,
      images: [{ url: `${SITE_URL}/og-image.jpg`, width: 1200, height: 630 }],
      locale: ogLocale(lang),
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [`${SITE_URL}/og-image.jpg`],
    },
    icons: {
      icon: [
        { url: "/favicon.ico", sizes: "any" },
        { url: "/favicon-96x96.png", sizes: "96x96", type: "image/png" },
      ],
      apple: "/apple-touch-icon.png",
    },
    manifest: "/site.webmanifest",
    // ChatGPT Business Hub (chatgpt.com/business-hub), claimed as jssgmrs22 2026-12-22.
    verification: { other: { "business-profile-verification": "SUpDfB0H3Ms6QrykzqCwjTMtOGJakopqMcQSDJdMD7o" } },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-image-preview": "large",
        "max-snippet": -1,
      },
    },
  };
}

export default async function RootLayout({ children, params }: LayoutProps<"/[lang]">) {
  const { lang } = await params;

  if (!hasLocale(lang)) notFound();

  const dict = await getDictionary(lang);

  const ids = schemaIds(lang);

  const businessNode = {
    "@type": dict.metadata.type || "LocalBusiness",
    "@id": ids.business,
    name: dict.metadata.name,
    description: dict.metadata.description,
    url: `${SITE_URL}/${lang}`,
    ...(dict.metadata.phone && { telephone: dict.metadata.phone }),
    ...(dict.metadata.email && { email: dict.metadata.email }),
    image: `${SITE_URL}/og-image.jpg`,
    logo: `${SITE_URL}/logo.png`,
    ...(dict.metadata.address && {
      address: {
        "@type": "PostalAddress",
        // The public address is a locality only (a home office): «Carcavelos, Lisboa» → locality + region.
        addressLocality: dict.metadata.address.split(",")[0]!.trim(),
        ...(dict.metadata.address.includes(",") && { addressRegion: dict.metadata.address.split(",").slice(1).join(",").trim() }),
        addressCountry: "PT",
      },
    }),
    // Service-area business: no storefront, serves the whole country.
    areaServed: { "@type": "Country", name: "Portugal" },
    ...(dict.metadata.geo && {
      geo: {
        "@type": "GeoCoordinates",
        latitude: dict.metadata.geo.latitude,
        longitude: dict.metadata.geo.longitude,
      },
    }),
    // schema.org text from the SurgeX work plan's facts (`ignite client plan sync-site surgex`).
    ...((dict.metadata as { openingHours?: string | string[] }).openingHours && { openingHours: (dict.metadata as { openingHours?: string | string[] }).openingHours }),
    // the closures (holidays as closed days), written from the work plan by `ignite client plan sync-site surgex`
    ...((dict.metadata as { openingHoursSpecification?: object[] }).openingHoursSpecification?.length && { openingHoursSpecification: (dict.metadata as { openingHoursSpecification?: object[] }).openingHoursSpecification }),
    ...(dict.metadata.priceRange && { priceRange: dict.metadata.priceRange }),
    ...(dict.metadata.sameAs && { sameAs: dict.metadata.sameAs }),
  };

  const websiteNode = {
    "@type": "WebSite",
    "@id": ids.website,
    url: `${SITE_URL}/${lang}`,
    name: dict.metadata.name,
    description: dict.metadata.description,
    inLanguage: bcp47Locale(lang),
    publisher: { "@id": ids.business },
  };

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [websiteNode, businessNode],
  };

  return (
    <html lang={lang} className={`${inter.variable} ${jetbrains.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:px-4 focus:py-2 focus:bg-white focus:text-black focus:rounded"
        >
          {dict.ui.skipToContent}
        </a>
        <JsonLd data={jsonLd} />
        {children}
        <Analytics />
        <ContactTracking />
      </body>
    </html>
  );
}
