import { notFound } from "next/navigation";
import {
  getDictionary,
  hasLocale,
  getBlogDictionary,
  getServicesDictionary,
} from "../../dictionaries";
import { BLOG_ELSEWHERE, BLOG_LOCALE, getPostBySlug, getAllPosts, nextPosts } from "../../_lib/blog";
import ThemeProvider from "../../_components/theme-provider";
import Navbar from "../../_components/navbar";
import BackgroundSphere from "../../_components/background-sphere";
import Footer from "../../_components/footer";
import ChatWidget from "../../_components/chat-widget";
import WhatsappButton from "../../_components/whatsapp-button";
import BlogArticle from "../../_components/blog-article";
import JsonLd from "../../_components/json-ld";
import {
  SITE_URL,
  bcp47Locale,
  buildBreadcrumb,
  breadcrumbLabel,
  founderNode,
} from "../../_lib/seo";

const siteUrl = SITE_URL;

// Only slugs from generateStaticParams exist — anything else is a real 404 (not a streamed soft-404).
export const dynamicParams = false;

export async function generateStaticParams() {
  return getAllPosts(BLOG_LOCALE).map((post) => ({ lang: BLOG_LOCALE, slug: post.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string; slug: string }>;
}) {
  const { lang, slug } = await params;
  if (!hasLocale(lang)) return {};

  const post = getPostBySlug(lang, slug);
  if (!post) return {};

  return {
    title: `${post.title} | SurgeX`,
    description: post.description,
    alternates: {
      canonical: `${siteUrl}/${lang}/blog/${slug}`,
    },
    openGraph: {
      title: post.title,
      description: post.description,
      url: `${siteUrl}/${lang}/blog/${slug}`,
      type: "article",
      locale: lang === "pt" ? "pt_PT" : "en_US",
      article: {
        publishedTime: post.date,
        modifiedTime: post.updated ?? post.date,
      },
      images: [
        {
          url: `${siteUrl}/${lang}/blog/${slug}/opengraph-image`,
          width: 1200,
          height: 630,
          type: "image/png",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description: post.description,
      images: [`${siteUrl}/${lang}/blog/${slug}/opengraph-image`],
    },
  };
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ lang: string; slug: string }>;
}) {
  const { lang, slug } = await params;

  if (!hasLocale(lang)) notFound();

  const dict = await getDictionary(lang);
  const blogDict = await getBlogDictionary(lang);
  const post = getPostBySlug(lang, slug);

  if (!post) notFound();

  const { services } = await getServicesDictionary(lang);
  const about = services[post.service as keyof typeof services];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title,
    description: post.description,
    datePublished: post.date,
    dateModified: post.updated ?? post.date,
    author: founderNode(lang, dict.about.founder),
    publisher: {
      "@type": "Organization",
      name: "SurgeX",
      url: siteUrl,
    },
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": `${siteUrl}/${lang}/blog/${slug}`,
    },
    inLanguage: bcp47Locale(lang),
    ...(post.quickAnswer && {
      speakable: {
        "@type": "SpeakableSpecification",
        cssSelector: [".quick-answer"],
      },
    }),
  };

  const breadcrumbJsonLd = buildBreadcrumb(lang, [
    { name: breadcrumbLabel(lang, "blog"), path: "/blog" },
    { name: post.title, path: `/blog/${slug}` },
  ]);

  return (
    <ThemeProvider>
      <BackgroundSphere />
      <Navbar dict={dict.navbar} lang={lang} alternates={BLOG_ELSEWHERE} />
      <main>
        <JsonLd data={jsonLd} />
        <JsonLd data={breadcrumbJsonLd} />
        <BlogArticle
          post={post}
          // The page's own title says what it sells; its short name («Ser Encontrado») does not.
          service={about ? { href: `/${lang}/services/${post.service}`, name: about.meta.title.split(" | ")[0], description: about.shortDescription } : null}
          next={nextPosts(post)}
          dict={{
            backToBlog: blogDict.backToBlog,
            publishedOn: blogDict.publishedOn,
            category: blogDict.category,
            minuteRead: blogDict.minuteRead,
            quickAnswerLabel: blogDict.quickAnswerLabel,
            updatedOn: blogDict.updatedOn,
            serviceLabel: blogDict.serviceLabel,
            nextLabel: blogDict.nextLabel,
            author: { name: dict.about.founder.name, role: dict.about.founder.role, bio: dict.about.founder.description, more: blogDict.aboutAuthor },
          }}
          lang={lang}
        />
      </main>
      <Footer dict={dict.footer} />
      <ChatWidget dict={dict.chat} lang={lang} />
      <WhatsappButton dict={dict.whatsapp} />
    </ThemeProvider>
  );
}
