import type { NextConfig } from "next";
import pt from "./app/[lang]/dictionaries/pt.json";

const isDev = process.env.NODE_ENV === "development";

// The project pages embed the site itself: the demos are on vercel.app, a real client is on its own domain
// (four of them showed a blank box until 2026-12-23). Read from the showcase, so the next one needs nothing here.
const clientSites = [...new Set(pt.portfolio.projects.map((p) => new URL(p.url).origin).filter((o) => !o.endsWith(".vercel.app")))].join(" ");

const cspHeader = `
  default-src 'self';
  connect-src 'self' https://formspree.io;
  script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""};
  style-src 'self' 'unsafe-inline';
  img-src 'self' blob: data: https://www.zaask.pt;
  font-src 'self';
  object-src 'none';
  base-uri 'self';
  form-action 'self' https://formspree.io;
  frame-src 'self' https://www.google.com https://maps.google.com https://*.vercel.app ${clientSites};
  frame-ancestors 'none';
  upgrade-insecure-requests;
`;

/** 2026-09 rebrand: six service pages became five pillars. Old URLs 301 to the closest pillar. */
const LEGACY_SERVICE_REDIRECTS: Record<string, string> = {
  "ai-solutions": "customer-care",
  websites: "online-presence",
  automation: "customer-care",
  marketing: "social-media",
  "geo-aeo": "get-found",
};

/**
 * 2026-12-23: posts on the same subject folded into one (old address → the post that keeps it), and the English blog
 * taken off: 19 English pages brought 31 of 1,187 impressions, and the customers are Portuguese.
 */
const MERGED_POSTS: Record<string, string> = {
  "pt/blog/redes-sociais-vs-website": "pt/blog/porque-sua-empresa-precisa-website",
  "pt/blog/como-responder-avaliacoes-google": "pt/blog/otimizar-perfil-empresarial-google",
  "pt/blog/chatbot-para-pequenas-empresas": "pt/blog/automacao-whatsapp-negocios-locais",
  "pt/blog/ia-automatizacao-negocios-locais": "pt/blog/automacao-whatsapp-negocios-locais",
  "pt/blog/automacao-marcacoes-online": "pt/blog/automacao-whatsapp-negocios-locais",
  "en/blog/social-media-vs-website": "pt/blog/porque-sua-empresa-precisa-website",
  "en/blog/google-reviews-respond-guide": "pt/blog/otimizar-perfil-empresarial-google",
  "en/blog/chatbot-for-small-business": "pt/blog/automacao-whatsapp-negocios-locais",
  "en/blog/ai-automation-local-businesses": "pt/blog/automacao-whatsapp-negocios-locais",
  "en/blog/online-booking-automation": "pt/blog/automacao-whatsapp-negocios-locais",
  "en/blog": "pt/blog",
  "en/blog/google-business-profile-guide": "pt/blog/otimizar-perfil-empresarial-google",
  "en/blog/how-much-does-website-cost-portugal": "pt/blog/quanto-custa-website-portugal",
  "en/blog/local-seo-appear-on-google": "pt/blog/seo-local-aparecer-google",
  "en/blog/qr-digital-menu-restaurants": "pt/blog/menu-digital-qr-restaurantes",
  "en/blog/what-is-geo-aeo-ai-search": "pt/blog/o-que-e-geo-aeo-pesquisa-ia",
  "en/blog/whatsapp-automation-local-business": "pt/blog/automacao-whatsapp-negocios-locais",
  "en/blog/why-your-business-needs-website": "pt/blog/porque-sua-empresa-precisa-website",
};

const BARE_DOMAIN: { type: "host"; value: string }[] = [{ type: "host", value: "surgex\\.pt" }];

const nextConfig: NextConfig = {
  async redirects() {
    return [
      // surgex.pt → www, here and not in Vercel's domain settings: ChatGPT's Business Hub opens its verification file on
      // the bare domain and refuses a redirect (2026-12-22). Everything else on the bare domain still goes to www.
      { source: "/", has: BARE_DOMAIN, destination: "https://www.surgex.pt/", permanent: true },
      { source: "/:path((?!openai-business-profile-).+)", has: BARE_DOMAIN, destination: "https://www.surgex.pt/:path*", permanent: true },
      ...Object.entries(LEGACY_SERVICE_REDIRECTS).map(([from, to]) => ({
        source: `/:lang(en|pt)/services/${from}`,
        destination: `/:lang/services/${to}`,
        permanent: true,
      })),
      ...Object.entries(MERGED_POSTS).map(([from, to]) => ({ source: `/${from}`, destination: `/${to}`, permanent: true })),
      {
        source: "/:lang(en|pt)/services/training",
        destination: "/:lang/services",
        permanent: true,
      },
    ];
  },
  images: {
    formats: ["image/webp"],
    minimumCacheTTL: 2678400, // 31 days — local images never change
    deviceSizes: [640, 828, 1080, 1920],
    imageSizes: [16, 32, 48, 64, 128, 256],
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          {
            key: "Content-Security-Policy",
            value: cspHeader.replace(/\n/g, "").replace(/\s{2,}/g, " ").trim(),
          },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=()" },
        ],
      },
    ];
  },
};

export default nextConfig;
