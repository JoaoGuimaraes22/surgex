// node --test scripts/vercel-skip.test.mjs
import assert from "node:assert/strict";
import test from "node:test";
import { BATCH, decide, inputsOf } from "./vercel-skip.mjs";

const entry = (id, over = {}) => ({ id, name: id, url: `https://demo-${id}.vercel.app`, ...over });
const dict = (projects, over = {}) => ({ hero: "x", portfolio: { label: "P", projects }, projectsPage: { headline: "h", projectCount: `${projects.length} projects`, nicheNav: [] }, ...over });
const site = (projects, over = {}, code = "c1") => ({
  files: [{ path: "app/page.tsx", id: code }, ...projects.map((p) => ({ path: `public/portfolio/${p.id}.webp`, id: `i-${p.id}` }))],
  dicts: [dict(projects, over), dict(projects, over)],
});
const base = [entry("b"), entry("d")];
const live = inputsOf(site(base).files, site(base).dicts);
const says = (s, message) => decide(live, s.files, s.dicts, message).build;
const more = (n) => [entry("a0"), ...base, ...Array.from({ length: n - 1 }, (_, i) => entry(`z${i}`))];

test("nothing changed: skipped", () => assert.equal(says(site(base)), false));
test("new entries wait until there are BATCH, wherever they are inserted", () => {
  assert.equal(says(site(more(1))), false);
  assert.equal(says(site(more(BATCH - 1))), false);
  assert.equal(says(site(more(BATCH))), true);
});
test("a live entry changed, removed or with a new picture builds at once", () => {
  assert.equal(says(site([entry("b", { client: true }), entry("d")])), true);
  assert.equal(says(site([entry("b")])), true);
  const s = site(base); s.files.find((f) => f.path.endsWith("/b.webp")).id = "new";
  assert.equal(says(s), true);
});
test("code or copy builds at once, also with entries waiting", () => {
  assert.equal(says(site(more(2), {}, "c2")), true);
  assert.equal(says(site(more(2), { hero: "y" })), true);
});
test("the link of a demo that is not listed waits for the next build", () => {
  const s = site(base); s.files.push({ path: "content/demo-links.json", id: "l2" });
  assert.equal(says(s), false);
});
test("[deploy] builds; so does a live site that does not say", () => {
  assert.equal(says(site(base), "portfolio: x [deploy]"), true);
  assert.equal(decide(null, site(base).files, site(base).dicts).build, true);
});
