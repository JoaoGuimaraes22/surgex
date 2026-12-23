import Link from "next/link";

type ServiceItem = { title: string; description: string; href: string };

export default function AboutPageExtras({
  dict,
  children,
}: {
  /** Who we are and the clients: right after the opening. */
  children?: React.ReactNode;
  dict: {
    hero: {
      label: string;
      headline: string;
      subheadline: string;
    };
    whatWeDo: {
      label: string;
      headline: string;
      description: string;
      services: ServiceItem[];
      cta: string;
      ctaHref: string;
    };
    location: {
      label: string;
      headline: string;
      description: string;
      cityLabel: string;
      city: string;
      country: string;
      cityPage: { label: string; href: string };
      emailLabel: string;
      email: string;
      phoneLabel: string;
      phone: string;
      legalNameLabel: string;
      legalName: string;
      taxIdLabel: string;
      taxId: string;
    };
    connect: {
      label: string;
      headline: string;
      description: string;
      links: { label: string; href: string }[];
    };
  };
}) {
  return (
    <>
      <section className="relative z-[5] overflow-hidden px-10 pt-32 pb-16">
        <span className="font-mono text-[9px] uppercase tracking-[2px] text-muted">
          {dict.hero.label}
        </span>
        <h1
          className="mt-4 font-sans font-extralight leading-[0.9] tracking-[-1px]"
          style={{ fontSize: "clamp(40px, 7vw, 96px)" }}
        >
          {dict.hero.headline}
        </h1>
        <p className="mt-6 max-w-2xl text-base leading-relaxed text-muted">
          {dict.hero.subheadline}
        </p>
      </section>

      {children}

      <section className="relative z-[5] overflow-hidden px-10 py-16">
        <div className="mb-12">
          <span className="font-mono text-[9px] uppercase tracking-[2px] text-muted">
            {dict.whatWeDo.label}
          </span>
          <h2
            className="mt-4 font-sans font-extralight leading-[0.9] tracking-[-1px]"
            style={{ fontSize: "clamp(28px, 4vw, 48px)" }}
          >
            {dict.whatWeDo.headline}
          </h2>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted">
            {dict.whatWeDo.description}
          </p>
        </div>
        <div className="grid gap-px md:grid-cols-2 lg:grid-cols-3">
          {dict.whatWeDo.services.map((service, i) => (
            <Link
              key={service.href}
              href={service.href}
              className="group relative border border-muted/20 p-8 transition-colors duration-300 hover:border-foreground/40"
            >
              <span className="font-mono text-[10px] tracking-[2px] text-muted">
                ({String(i + 1).padStart(2, "0")})
              </span>
              <h3 className="mt-6 text-xl font-light tracking-[-0.5px]">
                {service.title}
              </h3>
              <div className="my-5 h-px w-12 bg-muted transition-all duration-500 group-hover:w-full group-hover:bg-foreground" />
              <p className="text-sm leading-relaxed text-muted">
                {service.description}
              </p>
            </Link>
          ))}
        </div>
        <Link
          href={dict.whatWeDo.ctaHref}
          className="mt-10 inline-block font-mono text-[10px] uppercase tracking-[2px] text-muted transition-colors duration-300 hover:text-foreground"
        >
          → {dict.whatWeDo.cta}
        </Link>
      </section>

      <section className="relative z-[5] overflow-hidden px-10 py-16">
        <div className="grid gap-px md:grid-cols-2">
          <div className="border border-muted/20 p-10">
            <span className="font-mono text-[9px] uppercase tracking-[2px] text-muted">
              {dict.location.label}
            </span>
            <h2
              className="mt-4 font-sans font-extralight leading-[0.9] tracking-[-1px]"
              style={{ fontSize: "clamp(28px, 4vw, 48px)" }}
            >
              {dict.location.headline}
            </h2>
            <p className="mt-6 max-w-md text-sm leading-relaxed text-muted">
              {dict.location.description}
            </p>
          </div>
          <div className="border border-muted/20 p-10">
            <dl id="legal" className="scroll-mt-32 space-y-6 text-sm">
              {[
                [dict.location.legalNameLabel, dict.location.legalName],
                [dict.location.taxIdLabel, dict.location.taxId],
              ].map(([label, value]) => (
                <div key={label}>
                  <dt className="text-foreground/60">{label}</dt>
                  <dd className="mt-1 text-foreground">{value}</dd>
                </div>
              ))}
              <div>
                <dt className="text-foreground/60">{dict.location.cityLabel}</dt>
                <dd className="mt-1 text-foreground">
                  {dict.location.city}, {dict.location.country}
                </dd>
                <dd className="mt-1">
                  <Link href={dict.location.cityPage.href} className="text-foreground/70 underline underline-offset-4 hover:text-foreground">
                    {dict.location.cityPage.label}
                  </Link>
                </dd>
              </div>
              <div>
                <dt className="text-foreground/60">{dict.location.emailLabel}</dt>
                <dd className="mt-1 text-foreground">
                  <a
                    href={`mailto:${dict.location.email}`}
                    className="hover:underline"
                  >
                    {dict.location.email}
                  </a>
                </dd>
              </div>
              <div>
                <dt className="text-foreground/60">{dict.location.phoneLabel}</dt>
                <dd className="mt-1 text-foreground">
                  <a
                    href={`tel:${dict.location.phone.replace(/\s/g, "")}`}
                    className="hover:underline"
                  >
                    {dict.location.phone}
                  </a>
                </dd>
              </div>
            </dl>
            {/* Zaask validates the site by this badge: its server sees the page it is shown on, so the full address goes
                with the request. Off again once validated (ignite tasks/todo.md 14c), with its line in next.config.ts. */}
            <a href="https://www.zaask.pt/user/contact433" target="_blank" rel="noopener" className="mt-8 inline-block">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="https://www.zaask.pt/widget?user=1103262&widget=pro-since" alt="SurgeX no Zaask" referrerPolicy="no-referrer-when-downgrade" />
            </a>
          </div>
        </div>
      </section>

      <section className="relative z-[5] overflow-hidden px-10 py-16">
        <span className="font-mono text-[9px] uppercase tracking-[2px] text-muted">
          {dict.connect.label}
        </span>
        <h2
          className="mt-4 font-sans font-extralight leading-[0.9] tracking-[-1px]"
          style={{ fontSize: "clamp(28px, 4vw, 48px)" }}
        >
          {dict.connect.headline}
        </h2>
        <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted">
          {dict.connect.description}
        </p>
        <ul className="mt-8 flex flex-wrap gap-3">
          {dict.connect.links.map((link) => (
            <li key={link.href}>
              <a
                href={link.href}
                target="_blank"
                rel="me noopener"
                className="border border-muted/30 px-4 py-2 font-mono text-[10px] uppercase tracking-[2px] text-muted transition-colors duration-300 hover:border-foreground/40 hover:text-foreground"
              >
                {link.label} →
              </a>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
