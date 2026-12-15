import Link from "next/link";

type Block = { tag: string; title: string; items: string[]; note: string };

export type HowItWorksDict = {
  label: string;
  headline: string;
  intro: string;
  monthly: Block;
  setup: Block;
  faqLabel: string;
  faqHeadline: string;
  faq: { question: string; answer: string }[];
  plansLabel: string;
  plans: { name: string; price: string; line: string }[];
  clientsLabel: string;
  clientsHeadline: string;
  visit: string;
  cta: { text: string; button: string };
};

export type ClientSite = { id: string; name: string; url: string; niche?: string; location?: string };

/**
 * «Como funciona» (2026-12-15): the questions leads ask on WhatsApp answered on
 * one page, all open (read on a phone, no taps): what the monthly covers, the
 * setup and when it is paid, then the questions, the bigger plans in a line
 * each, and the live client sites (the portfolio entries marked `client`).
 */
export default function HowItWorksPage({ dict, clients, lang }: { dict: HowItWorksDict; clients: ClientSite[]; lang: string }) {
  return (
    <>
      <section className="relative z-[5] overflow-hidden px-10 pt-32 pb-16">
        <span className="font-mono text-[9px] uppercase tracking-[2px] text-muted">{dict.label}</span>
        <h1 className="mt-4 font-sans font-extralight leading-[0.9] tracking-[-1px]" style={{ fontSize: "clamp(32px, 5vw, 64px)" }}>
          {dict.headline}
        </h1>
        <p className="mt-6 max-w-xl text-base leading-relaxed text-muted">{dict.intro}</p>
      </section>

      <section className="relative z-[5] overflow-hidden px-10 pb-24">
        <div className="grid gap-px md:grid-cols-2">
          {[dict.monthly, dict.setup].map((b) => (
            <div key={b.tag} className="border border-muted/20 p-8">
              <span className="font-mono text-[10px] tracking-[2px] text-muted">({b.tag})</span>
              <h2 className="mt-3 text-xl font-light tracking-[-0.3px]">{b.title}</h2>
              <ul className="mt-6 space-y-3 text-sm leading-relaxed">
                {b.items.map((it) => (
                  <li key={it} className="flex gap-3">
                    <span className="text-muted">+</span>
                    <span>{it}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-6 text-sm leading-relaxed text-muted">{b.note}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="relative z-[5] overflow-hidden px-10 pb-24">
        <span className="font-mono text-[9px] uppercase tracking-[2px] text-muted">{dict.faqLabel}</span>
        <h2 className="mt-4 text-2xl font-extralight tracking-[-0.5px] md:text-3xl">{dict.faqHeadline}</h2>
        <dl className="mt-10 max-w-3xl">
          {dict.faq.map((q, i) => (
            <div key={q.question} className="border-b border-muted/20 py-6">
              <dt className="flex items-baseline gap-4 text-base font-light tracking-[-0.3px]">
                <span className="font-mono text-[10px] tracking-[2px] text-muted">({String(i + 1).padStart(2, "0")})</span>
                {q.question}
              </dt>
              <dd className="mt-3 pl-10 text-sm leading-relaxed text-muted">{q.answer}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="relative z-[5] overflow-hidden px-10 pb-24">
        <span className="font-mono text-[9px] uppercase tracking-[2px] text-muted">{dict.plansLabel}</span>
        <div className="mt-6 max-w-3xl space-y-4">
          {dict.plans.map((p) => (
            <p key={p.name} className="text-sm leading-relaxed">
              <span className="font-light">{p.name}</span> <span className="font-mono text-xs text-muted">{p.price}</span>
              <span className="text-muted">: {p.line}</span>
            </p>
          ))}
        </div>
      </section>

      {clients.length > 0 && (
        <section className="relative z-[5] overflow-hidden px-10 pb-24">
          <span className="font-mono text-[9px] uppercase tracking-[2px] text-muted">{dict.clientsLabel}</span>
          <h2 className="mt-4 text-2xl font-extralight tracking-[-0.5px] md:text-3xl">{dict.clientsHeadline}</h2>
          <ul className="mt-8 grid gap-px sm:grid-cols-2">
            {clients.map((c) => (
              <li key={c.id} className="border border-muted/20 p-6">
                <p className="text-base font-light">{c.name}</p>
                <p className="mt-1 font-mono text-[10px] uppercase tracking-[1px] text-muted">
                  {[c.niche, c.location].filter(Boolean).join(" · ")}
                </p>
                <a href={c.url} target="_blank" rel="noopener noreferrer" className="mt-4 inline-block text-sm underline underline-offset-4">
                  {dict.visit}: {c.url.replace(/^https?:\/\//, "")}
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="relative z-[5] overflow-hidden px-10 pb-32">
        <div className="max-w-3xl border border-muted/20 p-8">
          <p className="text-base font-light leading-relaxed">{dict.cta.text}</p>
          <Link href={`/${lang}#contact`} className="mt-6 inline-block border border-foreground/40 px-6 py-3 font-mono text-[10px] uppercase tracking-[2px]">
            {dict.cta.button}
          </Link>
        </div>
      </section>
    </>
  );
}
