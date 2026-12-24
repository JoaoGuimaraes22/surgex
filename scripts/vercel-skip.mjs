/**
 * Vercel's `ignoreCommand`: exit 0 = skip this push (free), exit 1 = build (billed as at least a full minute on
 * 4 cores). Demos join the portfolio one by one, and one build per demo was a third of December 2026's build
 * minutes, so new portfolio entries alone wait until there are BATCH of them. Anything else builds at once: code,
 * copy, a changed or removed entry (a demo taken down, a client gone live), or `[deploy]` in the commit message.
 *
 * The live site says what it was built from, in `/build-inputs.txt` (written here just before a build); that needs
 * no git history, which Vercel cuts to 10 commits. A demo still waiting keeps its tracked link: `/v/<project>`
 * asks equipa for the ones it does not know.
 */
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import fs from "node:fs";
import { pathToFileURL } from "node:url";

export const BATCH = 10;
const LIVE = "https://www.surgex.pt/build-inputs.txt";
const DICTS = ["en", "pt"].map((l) => `app/[lang]/dictionaries/${l}.json`);
const IMAGES = "public/portfolio/";
/** Links of the demos not listed: they go out with the next build (until then `/v/<project>` asks equipa). */
const LINKS = "content/demo-links.json";

const hash = (v) => createHash("sha256").update(typeof v === "string" ? v : JSON.stringify(v)).digest("hex").slice(0, 24);

/** @param {{ path: string, id: string }[]} files the commit's files with their git ids @param {any[]} dicts en, pt */
export function inputsOf(files, dicts, onlyIds = null) {
  const image = new Map(files.filter((f) => f.path.startsWith(IMAGES)).map((f) => [f.path, f.id]));
  const core = files.filter((f) => !f.path.startsWith(IMAGES) && !DICTS.includes(f.path) && f.path !== LINKS).map((f) => `${f.path} ${f.id}`);
  const ids = dicts[1].portfolio.projects.map((p) => p.id);
  const keep = onlyIds ? new Set(onlyIds) : null;
  // The count and the niche list grow with every demo; they go out with the batch.
  const copy = dicts.map((d) => ({ ...d, portfolio: { ...d.portfolio, projects: null }, projectsPage: { ...d.projectsPage, projectCount: null, nicheNav: null } }));
  // Sorted: a new entry is inserted among the others, which does not change them.
  const entries = dicts.flatMap((d) => d.portfolio.projects.filter((p) => !keep || keep.has(p.id)).map((p) => `${JSON.stringify(p)} ${image.get(`${IMAGES}${p.id}.webp`) ?? ""}`)).sort();
  return { core: hash([core, copy]), entries: hash(entries), ids };
}

/** @returns {{ build: boolean, why: string }} */
export function decide(live, files, dicts, message = "") {
  if (message.includes("[deploy]")) return { build: true, why: "[deploy] in the commit message" };
  if (!live?.core || !Array.isArray(live.ids)) return { build: true, why: "the live site does not say what it was built from" };
  const now = inputsOf(files, dicts, live.ids);
  if (now.core !== live.core) return { build: true, why: "the site itself changed" };
  if (now.entries !== live.entries) return { build: true, why: "a portfolio entry that is live changed or went away" };
  const known = new Set(live.ids);
  const added = now.ids.filter((id) => !known.has(id)).length;
  if (added >= BATCH) return { build: true, why: `${added} new portfolio entries` };
  return { build: false, why: added ? `${added} of ${BATCH} new portfolio entries, waiting for the rest` : "nothing changed" };
}

export function filesAtHead() {
  const out = execFileSync("git", ["ls-tree", "-r", "-z", "HEAD"], { encoding: "utf-8", maxBuffer: 64 * 1024 * 1024 });
  return out.split("\0").filter(Boolean).map((l) => ({ path: l.slice(l.indexOf("\t") + 1), id: l.split(/\s/)[2] }));
}

async function main() {
  if ((process.env.VERCEL_ENV ?? "production") !== "production") return console.log("not production: skipped"), 0;
  const files = filesAtHead();
  const dicts = DICTS.map((p) => JSON.parse(execFileSync("git", ["show", `HEAD:${p}`], { encoding: "utf-8", maxBuffer: 64 * 1024 * 1024 })));
  const live = await fetch(LIVE, { signal: AbortSignal.timeout(15_000) }).then((r) => (r.ok ? r.json() : null)).catch(() => null);
  const { build, why } = decide(live, files, dicts, process.env.VERCEL_GIT_COMMIT_MESSAGE);
  console.log(`${build ? "building" : "skipped"}: ${why}`);
  if (build) fs.writeFileSync("public/build-inputs.txt", JSON.stringify(inputsOf(files, dicts)));
  return build ? 1 : 0;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  main().then((code) => process.exit(code), (err) => { console.error(err); process.exit(1); });
}
