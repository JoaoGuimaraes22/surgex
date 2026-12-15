import { notFound } from "next/navigation";
import { getDictionary, hasLocale } from "../dictionaries";
import ThemeProvider from "../_components/theme-provider";
import BackgroundSphere from "../_components/background-sphere";
import Navbar from "../_components/navbar";
import Footer from "../_components/footer";
import ChatWidget from "../_components/chat-widget";
import WhatsappButton from "../_components/whatsapp-button";
import HowItWorksPage, { type ClientSite } from "../_components/how-it-works-page";
import JsonLd from "../_components/json-ld";
import { visibleProjects } from "../_lib/hidden-projects";
import { SITE_URL, buildBreadcrumb, breadcrumbLabel, ogLocale } from "../_lib/seo";

const siteUrl = SITE_URL;
const PATH = "/como-funciona";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const { meta } = (await getDictionary(lang)).howItWorksPage;
  return {
    title: meta.title,
    description: meta.description,
    alternates: {
      canonical: `${siteUrl}/${lang}${PATH}`,
      languages: { en: `${siteUrl}/en${PATH}`, pt: `${siteUrl}/pt${PATH}` },
    },
    openGraph: {
      title: meta.title,
      description: meta.description,
      url: `${siteUrl}/${lang}${PATH}`,
      type: "website",
      images: [{ url: `${siteUrl}/og-image.jpg`, width: 1200, height: 630 }],
      locale: ogLocale(lang),
    },
    twitter: { card: "summary_large_image", title: meta.title, description: meta.description },
  };
}

export default async function ComoFuncionaPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const dict = await getDictionary(lang);
  const page = dict.howItWorksPage;
  // the live client sites, as the portfolio marks them (`client: true`), never a hidden one
  const clients: ClientSite[] = visibleProjects(dict.portfolio.projects as Array<ClientSite & { client?: boolean }>).filter((p) => p.client && p.url);

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    url: `${siteUrl}/${lang}${PATH}`,
    mainEntity: page.faq.map((q) => ({ "@type": "Question", name: q.question, acceptedAnswer: { "@type": "Answer", text: q.answer } })),
  };
  const breadcrumbJsonLd = buildBreadcrumb(lang, [{ name: breadcrumbLabel(lang, "howItWorks"), path: PATH }]);

  return (
    <ThemeProvider>
      <BackgroundSphere />
      <Navbar dict={dict.navbar} lang={lang} />
      <main>
        <JsonLd data={faqJsonLd} />
        <JsonLd data={breadcrumbJsonLd} />
        <HowItWorksPage dict={page} clients={clients} lang={lang} />
      </main>
      <Footer dict={dict.footer} />
      <ChatWidget dict={dict.chat} lang={lang} />
      <WhatsappButton dict={dict.whatsapp} />
    </ThemeProvider>
  );
}
