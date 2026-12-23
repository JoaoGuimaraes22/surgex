import { notFound } from "next/navigation";
import {
  getDictionary,
  hasLocale,
  getServicesDictionary,
  getBlogDictionary,
} from "../../dictionaries";
import ThemeProvider from "../../_components/theme-provider";
import BackgroundSphere from "../../_components/background-sphere";
import Navbar from "../../_components/navbar";
import Footer from "../../_components/footer";
import ChatWidget from "../../_components/chat-widget";
import WhatsappButton from "../../_components/whatsapp-button";
import ServiceLanding from "../../_components/service-landing";
import ClientCases from "../../_components/client-cases";
import { getAllPosts } from "../../_lib/blog";
import JsonLd from "../../_components/json-ld";
import { SITE_URL, buildBreadcrumb, breadcrumbLabel } from "../../_lib/seo";

const siteUrl = SITE_URL;

const SERVICE_SLUGS = [
  "online-presence",
  "get-found",
  "customer-care",
  "social-media",
  "campaigns",
];

// Only slugs from generateStaticParams exist — anything else is a real 404 (not a streamed soft-404).
export const dynamicParams = false;

export async function generateStaticParams() {
  return SERVICE_SLUGS.flatMap((slug) =>
    ["en", "pt"].map((lang) => ({ lang, slug }))
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string; slug: string }>;
}) {
  const { lang, slug } = await params;
  if (!hasLocale(lang)) return {};

  const servicesDict = await getServicesDictionary(lang);
  const service =
    servicesDict.services[slug as keyof typeof servicesDict.services];
  if (!service) return {};

  const otherLang = lang === "pt" ? "en" : "pt";

  return {
    title: service.meta.title,
    description: service.meta.description,
    alternates: {
      canonical: `${siteUrl}/${lang}/services/${slug}`,
      languages: {
        [lang]: `${siteUrl}/${lang}/services/${slug}`,
        [otherLang]: `${siteUrl}/${otherLang}/services/${slug}`,
      },
    },
    openGraph: {
      title: service.meta.title,
      description: service.meta.description,
      url: `${siteUrl}/${lang}/services/${slug}`,
      type: "website",
      images: [{ url: `${siteUrl}/og-image.jpg`, width: 1200, height: 630 }],
      locale: lang === "pt" ? "pt_PT" : "en_US",
    },
    twitter: {
      card: "summary_large_image",
      title: service.meta.title,
      description: service.meta.description,
    },
  };
}

export default async function ServiceDetailPage({
  params,
}: {
  params: Promise<{ lang: string; slug: string }>;
}) {
  const { lang, slug } = await params;

  if (!hasLocale(lang)) notFound();

  const dict = await getDictionary(lang);
  const servicesDict = await getServicesDictionary(lang);
  const service =
    servicesDict.services[slug as keyof typeof servicesDict.services];

  if (!service) notFound();

  const { guides } = await getBlogDictionary(lang);
  const posts = getAllPosts(lang).filter((p) => p.service === slug).map(({ slug, title, description }) => ({ slug, title, description }));

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: service.title,
    description: service.meta.description,
    provider: {
      "@type": "Organization",
      name: "SurgeX",
      url: "https://www.surgex.pt",
    },
    url: `${siteUrl}/${lang}/services/${slug}`,
  };

  const faqJsonLd = service.faq?.items?.length
    ? {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: service.faq.items.map(
          (item: { question: string; answer: string }) => ({
            "@type": "Question",
            name: item.question,
            acceptedAnswer: {
              "@type": "Answer",
              text: item.answer,
            },
          })
        ),
      }
    : null;

  const breadcrumbJsonLd = buildBreadcrumb(lang, [
    { name: breadcrumbLabel(lang, "services"), path: "/services" },
    { name: service.title, path: `/services/${slug}` },
  ]);

  return (
    <ThemeProvider>
      <BackgroundSphere />
      <Navbar dict={dict.navbar} lang={lang} />
      <main>
        <JsonLd data={jsonLd} />
        {faqJsonLd && <JsonLd data={faqJsonLd} />}
        <JsonLd data={breadcrumbJsonLd} />
        <ServiceLanding service={service} lang={lang} guides={{ ...guides, posts }}>
          {slug === "online-presence" && <ClientCases dict={dict.cases} projects={dict.portfolio.projects} />}
        </ServiceLanding>
      </main>
      <Footer dict={dict.footer} />
      <ChatWidget dict={dict.chat} lang={lang} />
      <WhatsappButton dict={dict.whatsapp} />
    </ThemeProvider>
  );
}
