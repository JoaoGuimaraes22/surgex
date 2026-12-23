import { buildLlmsTxt, type Locale } from "../[lang]/_lib/llms";
import { BLOG_LOCALE, getAllPosts } from "../[lang]/_lib/blog";
import { getCitiesDictionary, getServicesDictionary } from "../[lang]/dictionaries";
import { SITE_URL } from "../[lang]/_lib/seo";

// /llms.txt, the AI crawlers' summary of surgex.pt, built from the dictionaries
// (`_lib/llms.ts`, the base template's generator): edit the dicts, not this file.
// `extra` adds what lives in its own dicts: the service pages (with their FAQ),
// the city pages and the blog.
export const dynamic = "force-static";

type Row = Record<string, unknown>;
const str = (v: unknown) => (typeof v === "string" ? v.replace(/\s+/g, " ").trim() : "");

async function extra(lang: Locale): Promise<string[]> {
  const lines: string[] = [];
  const services = (await getServicesDictionary(lang)).services as Record<string, Row>;
  for (const [slug, s] of Object.entries(services)) {
    lines.push(`### ${str(s.title)} (${SITE_URL}/${lang}/services/${slug})`, "");
    if (str(s.shortDescription)) lines.push(str(s.shortDescription), "");
    const faq = (s.faq as { items?: Row[] } | undefined)?.items ?? [];
    for (const q of faq) lines.push(`- ${str(q.question) || str(q.q)} ${str(q.answer) || str(q.a)}`.trim());
    if (faq.length) lines.push("");
  }
  const cities = (await getCitiesDictionary(lang)).cities as Record<string, Row>;
  lines.push(`### ${lang === "pt" ? "Cidades" : "Cities"}`, "");
  for (const [slug, c] of Object.entries(cities)) lines.push(`- [${str(c.name)}](${SITE_URL}/${lang}/cities/${slug}): ${str(c.description)}`);
  if (lang === BLOG_LOCALE) lines.push("", "### Blog", "");
  if (lang === BLOG_LOCALE) for (const p of getAllPosts(lang)) lines.push(`- [${p.title}](${SITE_URL}/${lang}/blog/${p.slug}): ${p.description}`);
  lines.push("");
  return lines;
}

export async function GET() {
  return new Response(await buildLlmsTxt({ demo: false, extra }), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
