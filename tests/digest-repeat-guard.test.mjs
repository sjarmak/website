import assert from "node:assert/strict";
import { access, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { test } from "node:test";
import YAML from "yaml";

import { collectRecentCoverage, normalizeUrl } from "../scripts/digest/recent-coverage.mjs";
import { makeDigestSandbox, runNode, sandboxEnv } from "./helpers/digest-sandbox.mjs";

const canonical = "https://arxiv.org/abs/2612.03381";
const aliases = [
  "https://arxiv.org/abs/2612.03381v2",
  "https://arxiv.org/pdf/2612.03381.pdf",
  "https://arxiv.org/html/2612.03381v3",
  "https://ui.adsabs.harvard.edu/abs/2026arXiv261203381R/abstract",
];

test("paper URLs share an identity without merging different papers or unrelated URLs", () => {
  for (const url of [canonical, ...aliases, "https://export.arxiv.org/pdf/2612.03381v2"]) {
    assert.equal(normalizeUrl(url), canonical, url);
  }
  assert.equal(normalizeUrl("https://arxiv.org/abs/0704.0001v2"), "https://arxiv.org/abs/0704.0001");
  for (const url of [
    "https://arxiv.org/abs/2612.03382",
    "https://example.org/abs/2612.03381v2",
    "https://arxiv.org.example.org/pdf/2612.03381",
    "https://arxiv.org/abs/2612.03381/other",
    "https://ui.adsabs.harvard.edu/abs/2026arXiv261203381R/other",
  ]) {
    assert.notEqual(normalizeUrl(url), canonical, url);
  }
  assert.equal(normalizeUrl("https://EXAMPLE.org/Post/?utm_source=feed&edition=2#part"), "https://example.org/Post?edition=2");
  assert.notEqual(normalizeUrl("https://example.org/Post"), normalizeUrl("https://example.org/post"));
});

test("paper matching preserves the cadence, track and half-open issue-date boundaries", async (t) => {
  const sandbox = await makeDigestSandbox(t);
  const contentDir = path.join(sandbox.repo, "src/content/digest");
  for (const [slug, date, cadence, track] of [
    ["lower", "2026-11-09", "weekly", "specialized"],
    ["catch-up", "2026-12-04", "weekly", "specialized"],
    ["too-old", "2026-11-08", "weekly", "specialized"],
    ["same-day", "2026-12-07", "weekly", "specialized"],
    ["other-track", "2026-12-04", "weekly", "general"],
    ["other-cadence", "2026-12-04", "daily", "specialized"],
  ]) {
    await writeFile(path.join(contentDir, `${slug}.md`), `---\n${YAML.stringify({ date, cadence, track, items: [{ url: aliases[3] }] })}---\n`);
  }
  const covered = await collectRecentCoverage({ contentDir, cadence: "weekly", track: "specialized", days: 28, before: "2026-12-07" });
  assert.deepEqual(covered.map((item) => item.slug), ["catch-up", "lower"]);
  assert.deepEqual(covered.map((item) => item.normalized), [canonical, canonical]);
});

test("publication rejects prior-paper aliases before writing, but accepts a different paper", async (t) => {
  const sandbox = await makeDigestSandbox(t);
  const contentDir = path.join(sandbox.repo, "src/content/digest");
  await writeFile(path.join(contentDir, "weekly-2026-12-04.md"), `---\n${YAML.stringify({ date: "2026-12-04", cadence: "weekly", track: "specialized", items: [{ title: "Prior paper", url: canonical }] })}---\n`);
  const spec = {
    slug: "weekly-2026-12-07", title: "Next issue", date: "2026-12-07",
    cadence: "weekly", track: "specialized", summary: "Fixture", topics: ["agentic-coding"],
    body: "New body.", items: aliases.map((url) => ({ title: "Same paper", url })),
  };
  const specFile = path.join(sandbox.root, "spec.json");
  const run = () => runNode("scripts/digest/publish-digest.mjs", ["--spec", specFile], {
    cwd: sandbox.repo, env: sandboxEnv(sandbox, null, { DIGEST_REPEAT_GUARD_DAYS: "28" }),
  }).done;
  await writeFile(specFile, JSON.stringify(spec));
  const rejected = await run();
  assert.notEqual(rejected.status, 0);
  assert.match(rejected.stderr, /repeat guard: 4 item\(s\)/);
  for (const url of aliases) assert.ok(rejected.stderr.includes(url));
  const entry = path.join(contentDir, `${spec.slug}.md`);
  await assert.rejects(access(entry), { code: "ENOENT" });
  spec.items = [{ title: "Different paper", url: "https://arxiv.org/abs/2612.03382" }];
  await writeFile(specFile, JSON.stringify(spec));
  const accepted = await run();
  assert.equal(accepted.status, 0, accepted.stderr);
  assert.ok((await readFile(entry, "utf8")).includes("https://arxiv.org/abs/2612.03382"));
});
