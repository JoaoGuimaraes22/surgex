import "server-only";
import { getDictionary } from "../dictionaries";
import { SITE_URL } from "./seo";
import { i18n, type Locale } from "@/i18n-config";
export type { Locale };

// surgex.pt keeps every locale under its prefix (`/` → `/pt`).
const localeUrl = (lang: Locale) => `${SITE_URL}/${lang}`;

/**
 * The AEO summary served at /llms.txt (`app/llms.txt/route.ts`), built from the
 * dictionaries so it never drifts from the site (ported from the base template,
 * `services/web-dev/base/app/[lang]/_lib/llms.ts`, 2026-12-03; keep the two alike): the business
 * (metadata), then per locale every section that has a title, read through the
 * shapes the templates share — `{title|name, description|text}` items, FAQ
 * `{question|q, answer|a}`, plans `{name, price|amount, period|unit}`, steps, `{label, value}` stats,
 * `{day(s), time|hours}` hours and review quotes. Chrome keys are skipped.
 * `extra(lang)` appends more lines per locale (cms-blog: the articles).
 *
 * `demo` (true in a scaffold) opens the file with the demo banner's disclaimer:
 * the pages carry it, so the AI summary must too. It goes off with the banner and
 * `noindex` when the site graduates to a paying client.
 */

type Dict = Record<string, unknown>;
type Row = Record<string, unknown>;

const SKIP = new Set([
  "metadata", "navbar", "footer", "ui", "chrome", "galleryStrip", "gallery", "beforeAfter",
  "scrollProgress", "socials", "reserveBar", "appointmentBar", "trialBar", "quoteBar", "privacidade", "privacy",
  // surgex.pt: the chat widget, the WhatsApp button, the projects (140+ demos, some hidden by
  // `hidden-projects.ts`: never listed here; the Projects page is the place for them)
  "chat", "whatsapp", "projectsPage", "portfolio",
]);
const MAX_REVIEWS = 3;
// Same words as `_components/demo-banner.tsx`.
const DEMO_NOTE =
  "DEMONSTRATION SITE built by SurgeX (https://surgex.pt). Not affiliated with or endorsed by this business; content is illustrative only. / SITE DE DEMONSTRAÇÃO criado pela SurgeX. Não afiliado nem associado a este negócio; conteúdo meramente ilustrativo.";

const str = (v: unknown): string => (typeof v === "string" ? v.replace(/\s+/g, " ").trim() : "");
const isRow = (v: unknown): v is Row => !!v && typeof v === "object" && !Array.isArray(v);
const rows = (v: unknown): Row[] => (Array.isArray(v) ? v.filter(isRow) : []);

function rowLine(row: Row): string | null {
  const q = str(row.question) || str(row.q);
  if (q) return `- ${q} ${str(row.answer) || str(row.a)}`.trim();

  const quote = str(row.quote) || (str(row.text) && str(row.name) && row.rating != null ? str(row.text) : "");
  if (quote) return `- «${quote}» (${str(row.name)})`;

  const day = str(row.day) || str(row.days);
  if (day) return `- ${day}: ${str(row.time) || str(row.hours)}`;

  const name = str(row.title) || str(row.name);
  if (name) {
    const amount = row.price ?? row.amount;
    const price = str(amount) || (typeof amount === "number" ? String(amount) : "");
    const priced = price ? `${name} (${[str(row.currency), price, str(row.period) || str(row.unit)].filter(Boolean).join(" ")})` : name;
    const text = str(row.description) || str(row.text) || str(row.role);
    return text ? `- ${priced}: ${text}` : `- ${priced}`;
  }

  const label = str(row.label);
  const value = str(row.value) || (typeof row.value === "number" ? String(row.value) : "") || (typeof row.target === "number" ? `${row.target}${str(row.suffix)}` : "");
  if (label && value) return `- ${value} ${label}`;
  return null;
}

function sectionLines(section: Row): string[] {
  const title = str(section.title) || str(section.heading) || str(section.headline);
  if (!title) return [];
  const lines = [`### ${title}`, ""];
  const intro = str(section.description) || str(section.subtitle) || str(section.text);
  if (intro) lines.push(intro, "");
  for (const p of Array.isArray(section.paragraphs) ? section.paragraphs : []) {
    if (str(p)) lines.push(str(p), "");
  }
  let reviews = 0;
  for (const value of Object.values(section)) {
    for (const row of rows(value)) {
      const line = rowLine(row);
      if (!line) continue;
      if (line.startsWith("- «") && ++reviews > MAX_REVIEWS) continue;
      lines.push(line);
    }
  }
  // A section with nothing readable under its title (only nested objects) says nothing: left out.
  if (lines.length === 2) return [];
  if (lines[lines.length - 1] !== "") lines.push("");
  return lines;
}

const LOCALE_NAMES: Record<string, string> = { pt: "Português", en: "English" };

export async function buildLlmsTxt(opts: {
  demo: boolean;
  extra?: (lang: Locale) => Promise<string[]>;
}): Promise<string> {
  const head = (await getDictionary(i18n.defaultLocale)) as Dict;
  const meta = isRow(head.metadata) ? head.metadata : {};
  const lines = [`# ${str(meta.name)}`, ""];
  if (opts.demo) lines.push(`> ${DEMO_NOTE}`, "");
  if (str(meta.description)) lines.push(`> ${str(meta.description)}`, "");
  for (const [label, key] of [["Address", "address"], ["Phone", "phone"], ["Email", "email"]] as const) {
    if (str(meta[key])) lines.push(`- ${label}: ${str(meta[key])}`);
  }
  lines.push(`- Website: ${SITE_URL}`, "");

  for (const lang of i18n.locales) {
    const dict = (await getDictionary(lang)) as Dict;
    lines.push(`## ${LOCALE_NAMES[lang] ?? lang} (${localeUrl(lang)})`, "");
    for (const [key, section] of Object.entries(dict)) {
      if (SKIP.has(key) || !isRow(section)) continue;
      lines.push(...sectionLines(section));
    }
    if (opts.extra) lines.push(...(await opts.extra(lang)));
  }
  return lines.join("\n").replace(/\n{3,}/g, "\n\n").trimEnd() + "\n";
}
