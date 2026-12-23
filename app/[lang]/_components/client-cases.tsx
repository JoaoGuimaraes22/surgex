export type CasesDict = {
  label: string;
  headline: string;
  description: string;
  visit: string;
  items: { id: string; name: string; description: string }[];
};
type Project = { id: string; image: string; url: string };

/** The clients' own sites, with what we did. No numbers of theirs: the contract keeps those confidential (Cláusula 8.ª). */
export default function ClientCases({ dict, projects }: { dict: CasesDict; projects: Project[] }) {
  return (
    <section className="relative z-[5] overflow-hidden px-10 py-24">
      <span className="font-mono text-[9px] uppercase tracking-[2px] text-muted">{dict.label}</span>
      <h2 className="mt-4 font-sans font-extralight leading-[0.95] tracking-[-1px]" style={{ fontSize: "clamp(28px, 4vw, 48px)" }}>
        {dict.headline}
      </h2>
      <p className="mt-4 max-w-2xl text-base leading-relaxed text-foreground/70">{dict.description}</p>
      <div className="mt-12 grid gap-8 md:grid-cols-2">
        {dict.items.map((c) => {
          const p = projects.find((x) => x.id === c.id);
          if (!p) return null;
          return (
            <a key={c.id} href={p.url} target="_blank" rel="noopener" className="group block border border-muted/20 transition-colors duration-300 hover:border-foreground/40">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={p.image} alt={c.name} loading="lazy" className="aspect-[16/10] w-full object-cover object-top" />
              <div className="p-6">
                <h3 className="text-xl font-light tracking-[-0.5px]">{c.name}</h3>
                <p className="mt-3 text-sm leading-relaxed text-foreground/70">{c.description}</p>
                <span className="mt-4 inline-block text-sm underline underline-offset-4">
                  {dict.visit} {new URL(p.url).hostname}
                </span>
              </div>
            </a>
          );
        })}
      </div>
    </section>
  );
}
