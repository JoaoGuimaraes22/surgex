import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { match } from "@formatjs/intl-localematcher";
import Negotiator from "negotiator";
import { i18n } from "./i18n-config";
import demoLinks from "./content/demo-links.json";

/** Demos that left the portfolio (up to 5 per niche since 2026-12-24): their old page leads to their niche. */
function unlistedProject(pathname: string): string | null {
  const [, lang, id] = pathname.match(/^\/(en|pt)\/projects\/([a-z0-9-]+)\/?$/) ?? [];
  const demo = id && Object.hasOwn(demoLinks, id) ? demoLinks[id as keyof typeof demoLinks] : null;
  return demo ? `/${lang}/projects#${demo.niche}` : null;
}

function getLocale(request: NextRequest): string {
  const headers: Record<string, string> = {};
  request.headers.forEach((value, key) => {
    headers[key] = value;
  });
  const languages = new Negotiator({ headers })
    .languages()
    .filter((l) => l !== "*");
  return match(languages, [...i18n.locales], i18n.defaultLocale);
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const pathnameHasLocale = i18n.locales.some(
    (locale) => pathname.startsWith(`/${locale}/`) || pathname === `/${locale}`
  );

  if (pathnameHasLocale) {
    const unlisted = unlistedProject(pathname);
    // 307: a demo can come back to the list
    return unlisted ? NextResponse.redirect(new URL(unlisted, request.url), 307) : undefined;
  }

  const locale = getLocale(request);
  request.nextUrl.pathname = `/${locale}${pathname}`;
  return NextResponse.redirect(request.nextUrl, 308);
}

export const config = {
  matcher: ["/((?!api|v/|_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt|llms.txt|site.webmanifest|.*\\.(?:jpg|jpeg|png|gif|svg|ico|webp|avif|mp4|webm|txt|xml|html)).*)"],
};
