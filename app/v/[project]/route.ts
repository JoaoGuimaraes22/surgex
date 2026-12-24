import { after } from "next/server";
import pt from "../../[lang]/dictionaries/pt.json";
import demoLinks from "../../../content/demo-links.json";

export const dynamic = "force-dynamic";

const EQUIPA_VISITA = "https://equipa.surgex.pt/api/visita/";
const FALLBACK = "https://www.surgex.pt/pt";
const PROJECT = /^[a-z0-9][a-z0-9-]*$/;

/**
 * project → demo URL, for the demos hosted on Vercel (a real domain is a client's site: equipa decides): the
 * portfolio's, and the ones that are online but not listed there (`content/demo-links.json`).
 */
const DEMOS = new Map(
  [...(pt.portfolio.projects as { id: string; url?: string }[]), ...Object.entries(demoLinks).map(([id, d]) => ({ id, url: d.url }))]
    .filter((p) => p.url && /^https:\/\/[a-z0-9-]+\.vercel\.app\/?$/.test(p.url))
    .map((p) => [p.id, p.url!.replace(/\/$/, "")]),
);

/**
 * The tracked demo link every outreach message carries (`surgex.pt/v/<project>`,
 * ignite `trackedLink`). Answered here since 2026-12-21: the lead goes straight to
 * the demo, and the visit is reported to equipa after the response (`after`), so a
 * cold equipa or database (~2 s on a first click) or an equipa outage never sits
 * between the lead and the demo. A project in neither list goes through
 * equipa's own redirect (`GET /api/visita`), which looks the lead up.
 */
export async function GET(req: Request, { params }: { params: Promise<{ project: string }> }): Promise<Response> {
  const { project } = await params;
  if (!PROJECT.test(project)) return redirect(FALLBACK);
  const demo = DEMOS.get(project);
  if (!demo) return redirect(EQUIPA_VISITA + project);

  const userAgent = req.headers.get("user-agent") ?? "";
  after(async () => {
    try {
      await fetch(EQUIPA_VISITA + project, {
        method: "POST",
        headers: { "x-visitor-user-agent": userAgent },
        signal: AbortSignal.timeout(10_000),
      });
    } catch (err) {
      console.error("visita:", project, err);
    }
  });
  return redirect(`${demo}/pt`);
}

function redirect(location: string): Response {
  return new Response(null, { status: 302, headers: { Location: location, "Cache-Control": "no-store" } });
}
