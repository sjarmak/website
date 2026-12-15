import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { access, mkdir, readFile, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { test } from "node:test";
import { setTimeout as delay } from "node:timers/promises";

import { readEntryAudio } from "../scripts/digest/entry-audio.mjs";
import {
  CONCEPT_ASSIGNMENTS_REL,
  EXPLORERS_REL,
  git,
  makeDigestSandbox,
  REPO_ROOT,
  runProcess,
  sandboxEnv,
  TEST_ACCOUNT_ID,
} from "./helpers/digest-sandbox.mjs";
import { HAS_FFMPEG, fakeKokoroVenv } from "./helpers/fake-kokoro.mjs";
import { startFakeMediaServer } from "./helpers/fake-media-server.mjs";

const STUB_CLAUDE = path.join(REPO_ROOT, "tests", "helpers", "stub-claude.mjs");
const DATE = "2026-10-16";
const SLUG = `daily-${DATE}`;
const KEY = `digests/${SLUG}.mp3`;
const ENTRY_REL = `src/content/digest/${SLUG}.md`;
const PENDING_REL = path.join(".digest-runs", "pending-audio", `${SLUG}.json`);
const needsFfmpeg = { skip: !HAS_FFMPEG && "ffmpeg is not installed" };

async function exists(file) {
  try {
    await access(file);
    return true;
  } catch {
    return false;
  }
}

async function setup(t, { backend = "r2", extraEnv = {} } = {}) {
  const fake = await startFakeMediaServer();
  t.after(() => fake.close());
  const sandbox = await makeDigestSandbox(t, { prefix: "digest-run-", withScripts: true });
  const runSh = path.join(sandbox.repo, "scripts", "digest", "run.sh");
  const r2EnvFile = path.join(sandbox.root, "r2.env");
  await writeFile(
    r2EnvFile,
    [
      `R2_ACCOUNT_ID=${TEST_ACCOUNT_ID}`,
      "R2_ACCESS_KEY_ID=test-access",
      "R2_SECRET_ACCESS_KEY=test-secret",
      `R2_BUCKET=${fake.bucket}`,
      `R2_ENDPOINT_OVERRIDE=${fake.endpoint}`,
      "",
    ].join("\n"),
    { mode: 0o600 },
  );
  const stubLog = path.join(sandbox.root, "stub.log");
  const env = sandboxEnv(sandbox, fake, {
    MEDIA_BACKEND: backend,
    WEBSITE_DIR: sandbox.repo,
    R2_ENV_FILE: r2EnvFile,
    CLAUDE_BIN: STUB_CLAUDE,
    KOKORO_VENV: await fakeKokoroVenv(sandbox.root),
    DIGEST_DATE: DATE,
    DIGEST_PUSH: "0",
    STUB_LOG: stubLog,
    ...extraEnv,
  });
  for (const name of ["R2_ACCOUNT_ID", "R2_ACCESS_KEY_ID", "R2_SECRET_ACCESS_KEY", "R2_BUCKET", "R2_ENDPOINT_OVERRIDE"]) {
    delete env[name];
  }
  const run = (args, overrides = {}) =>
    runProcess("bash", [runSh, ...args], { cwd: sandbox.root, env: { ...env, ...overrides } });
  const committedEntry = (ref = "HEAD") => git(sandbox.repo, "show", `${ref}:${ENTRY_REL}`);
  const stubEvents = async () =>
    (await readFile(stubLog, "utf8")).trim().split("\n").map((line) => JSON.parse(line));
  return { fake, sandbox, env, run, committedEntry, stubEvents };
}

test("run.sh rejects an unknown media backend before doing any work", async (t) => {
  const ctx = await setup(t, { extraEnv: { MEDIA_BACKEND: "s3" } });
  const result = await ctx.run(["daily"]).done;
  assert.equal(result.status, 2);
  assert.match(result.stderr, /MEDIA_BACKEND must be git or r2, found: s3/);
});

test("run.sh defaults the git media worktree to ~/website-worktrees/media", async (t) => {
  const ctx = await setup(t, { backend: "git" });
  const result = await ctx.run(["daily"], { HOME: ctx.sandbox.root }).done;
  assert.equal(result.status, 2);
  const expected = path.join(ctx.sandbox.root, "website-worktrees", "media");
  assert.ok(result.stderr.includes(`Media worktree not found at ${expected}`), result.stderr);
});

test("run.sh rejects a media wait that is not a positive whole number of seconds", async (t) => {
  const ctx = await setup(t);
  for (const [name, value] of [["MEDIA_START_DRAIN_SEC", "0"], ["MEDIA_DEPLOY_WAIT_SEC", "10m"], ["MEDIA_VERIFY_TIMEOUT_SEC", "1.5"]]) {
    const result = await ctx.run(["daily"], { STUB_SLUG: SLUG, [name]: value }).done;
    assert.equal(result.status, 2, name);
    assert.ok(result.stderr.includes(`${name} must be a positive whole number of seconds, found: ${value}`), result.stderr);
  }
  assert.equal(await exists(ctx.env.STUB_LOG), false);
});

test("run.sh in r2 mode fails fast when the credentials file is missing a variable", async (t) => {
  const ctx = await setup(t);
  await writeFile(ctx.env.R2_ENV_FILE, `R2_ACCOUNT_ID=${TEST_ACCOUNT_ID}\nR2_BUCKET=test-bucket\n`);
  const result = await ctx.run(["daily"], { STUB_SLUG: SLUG }).done;
  assert.equal(result.status, 2);
  assert.match(result.stdout, /R2 credentials missing: R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY/);
  assert.doesNotMatch(result.stdout + result.stderr, new RegExp(TEST_ACCOUNT_ID));
  assert.equal(await exists(ctx.env.STUB_LOG), false);
});

test("two concurrent runs take turns on the run lock", async (t) => {
  const ctx = await setup(t, { extraEnv: { STUB_SLEEP_MS: "1500" } });
  const [first, second] = await Promise.all([ctx.run(["daily"]).done, ctx.run(["daily"]).done]);
  assert.equal(first.status, 0, first.stderr);
  assert.equal(second.status, 0, second.stderr);
  const events = await ctx.stubEvents();
  assert.deepEqual(events.map((e) => e.event), ["start", "end", "start", "end"]);
  assert.equal(events[0].pid, events[1].pid);
  assert.equal(events[2].pid, events[3].pid);
  assert.ok(events[2].at >= events[1].at);
});

test("a run that cannot get the lock in time exits 75 and names the lock", async (t) => {
  const ctx = await setup(t, { extraEnv: { DIGEST_LOCK_WAIT_SEC: "1" } });
  const lockFile = path.join(ctx.sandbox.repo, ".digest-runs", "run.lock");
  await ctx.run(["attach-pending"]).done;
  const holder = spawn("flock", [lockFile, "sleep", "30"], { stdio: "ignore" });
  t.after(() => holder.kill("SIGKILL"));
  for (;;) {
    const probe = await runProcess("flock", ["-n", lockFile, "true"], { cwd: ctx.sandbox.root, env: ctx.env }).done;
    if (probe.status !== 0) break;
    await delay(20);
  }
  const result = await ctx.run(["daily"], { STUB_SLUG: SLUG }).done;
  assert.equal(result.status, 75);
  assert.match(result.stderr, /gave up after 1s waiting for .*\.digest-runs\/run\.lock/);
  assert.equal(await exists(ctx.env.STUB_LOG), false);
});

test("a generator exit 75 is not reported as a lock timeout and commits nothing", async (t) => {
  const ctx = await setup(t);
  const launcher = path.join(ctx.sandbox.root, "refusing-launcher");
  await writeFile(launcher, '#!/usr/bin/env bash\necho "subscription unavailable" >&2\nexit 75\n', { mode: 0o755 });
  const result = await ctx.run(["daily"], { CLAUDE_BIN: launcher }).done;
  assert.equal(result.status, 75);
  assert.match(result.stdout + result.stderr, /subscription unavailable/);
  assert.doesNotMatch(result.stdout + result.stderr, /gave up.*waiting|another digest run still holds/);
  assert.equal(git(ctx.sandbox.repo, "log", "-1", "--format=%s"), "sandbox baseline");
  assert.equal(git(ctx.sandbox.repo, "diff", "--cached", "--name-only"), "");
});

test("the Amp workflow blocks stale/remote data and isolates a fresh-source launch", async (t) => {
  const ctx = await setup(t);
  // Never let a regression in the preflight invoke the real installed Amp.
  const bin = path.join(ctx.sandbox.root, "bin");
  await mkdir(bin);
  await writeFile(path.join(bin, "amp"), '#!/usr/bin/env bash\necho "unexpected model launch" >&2\nexit 97\n', { mode: 0o755 });
  ctx.env.PATH = `${bin}:${process.env.PATH}`;
  const source = path.join(ctx.sandbox.root, "source");
  await mkdir(path.join(source, "node_modules", "pg"), { recursive: true });
  await writeFile(path.join(source, "package.json"), '{}');
  await mkdir(path.join(source, ".local-state"));
  const statusFile = path.join(source, ".local-state", "ingest-status.json");
  const now = Date.now();
  const poll = {
    version: 1, authority: "local-primary", source: "inoreader", status: "empty",
    startedAt: new Date(now - 60_000).toISOString(), completedAt: new Date(now).toISOString(),
    since: new Date(now - 8 * 86400_000).toISOString(), until: new Date(now - 60_000).toISOString(),
  };
  const old = new Date(now - 2 * 86400_000).toISOString();
  await writeFile(statusFile, JSON.stringify({ ...poll, startedAt: old, completedAt: old, until: old }));
  const driver = path.join(source, "node_modules", "pg", "index.js");
  await writeFile(driver, `exports.Client = class {
    async connect() {}
    async query(sql) {
      if (sql.includes('mirror_watermarks') || sql.includes('FROM items')) throw new Error('retired freshness evidence');
      return { rows: [] };
    }
    async end() {}
  };`);
  for (const url of ["postgres://localhost/mirror", "postgres://remote.example/mirror", "postgres://localhost/mirror?host=remote.example"]) {
    if (!url.endsWith("localhost/mirror")) {
      // With a complete empty poll a missing URL guard would allow generation.
      await writeFile(statusFile, JSON.stringify(poll));
    }
    await writeFile(path.join(source, ".env.local"), `LOCAL_DATABASE_URL=${url}\n`);
    const result = await ctx.run(["daily"], { CLAUDE_BIN: "", DIGEST_SOURCE_DIR: source }).done;
    assert.equal(result.status, 1, result.stdout + result.stderr);
    assert.match(result.stdout, /source freshness check failed/);
    assert.equal(await exists(ctx.env.STUB_LOG), false);
    assert.equal(ctx.fake.stats.puts, 0);
    assert.equal(git(ctx.sandbox.repo, "log", "-1", "--format=%s"), "sandbox baseline");
  }
  await writeFile(path.join(source, ".env.local"), "LOCAL_DATABASE_URL=postgres://localhost/mirror\n");
  const config = path.join(ctx.sandbox.root, "nonexistent-account");
  await mkdir(path.join(source, "node_modules", "tsx", "dist"), { recursive: true });
  await mkdir(path.join(source, "src", "mcp"), { recursive: true });
  await writeFile(path.join(source, "node_modules", "tsx", "dist", "cli.mjs"), "");
  await writeFile(path.join(source, "src", "mcp", "server.ts"), "");
  const recorded = path.join(ctx.sandbox.root, "amp-launch.json");
  await writeFile(path.join(bin, "amp"), `#!/usr/bin/env node
    const fs = require('node:fs');
    const args = process.argv.slice(2);
    if (args.includes('--help') || args.includes('--version')) {
      console.log('metadata only');
      process.exit(0);
    }
    const settings = JSON.parse(fs.readFileSync(args[args.indexOf('--settings-file') + 1], 'utf8'));
    const mcp = JSON.parse(fs.readFileSync(args[args.indexOf('--mcp-config') + 1], 'utf8'));
    fs.writeFileSync(${JSON.stringify(recorded)}, JSON.stringify({ args, settings, mcp, env: process.env }));
  `, { mode: 0o755 });
  const launcher = path.join(ctx.sandbox.repo, "scripts", "digest", "launch-amp.sh");
  const metadata = await runProcess("bash", [launcher, "--check"], {
    cwd: ctx.sandbox.repo,
    env: { ...ctx.env, DIGEST_SOURCE_DIR: source, PATH: `${bin}:${process.env.PATH}` },
  }).done;
  assert.equal(metadata.status, 0, metadata.stdout + metadata.stderr);
  assert.match(metadata.stdout, /linked subscription, tool isolation and source freshness NOT checked/);
  assert.equal(await exists(recorded), false, "metadata check must not execute an agent");
  Object.assign(ctx.env, {
    AMP_API_KEY: "test-amp-key", AMP_SETTINGS_FILE: "unsafe.json",
    CLAUDE_FLAGS: "--model wrong-model --dangerously-skip-permissions",
  });
  const success = await ctx.run(["daily"], {
    CLAUDE_BIN: "", DIGEST_SOURCE_DIR: source, CLAUDE_CONFIG_DIR: config,
    PATH: `${bin}:${process.env.PATH}`, ANTHROPIC_API_KEY: "must-not-leak", GC_CITY: "retired",
  }).done;
  assert.equal(success.status, 0, success.stdout + success.stderr);
  const launch = JSON.parse(await readFile(recorded, "utf8"));
  assert.ok(!launch.args.includes("--mode"));
  assert.equal(launch.args[launch.args.indexOf("--features") + 1], "");
  assert.equal(launch.args[launch.args.indexOf("--executor") + 1], "local");
  assert.ok(launch.args[launch.args.indexOf("-x") + 1].includes(`daily-${DATE}`));
  assert.equal(launch.env.CLAUDE_CONFIG_DIR, undefined);
  assert.equal(launch.env.ANTHROPIC_API_KEY, undefined);
  assert.equal(launch.env.AMP_API_KEY, undefined);
  assert.equal(launch.env.AMP_SETTINGS_FILE, undefined);
  assert.equal(launch.env.GC_CITY, undefined);
  assert.equal(launch.env.LOCAL_DATABASE_URL, undefined);
  assert.deepEqual(Object.keys(launch.mcp), ["code-intel-copilot"], "Amp CLI expects a flat server map");
  assert.equal(launch.mcp["code-intel-copilot"].env.COPILOT_DB_MODE, "mirror");
  assert.equal(launch.mcp["code-intel-copilot"].env.PGOPTIONS, "-c default_transaction_read_only=on");
  assert.equal(launch.settings["amp.dangerouslyAllowAll"], false);
  assert.ok(launch.settings["amp.tools.enable"].includes("async_shell_command"),
    "model-facing shell_command dispatches through async_shell_command");
  const draftDir = launch.args[launch.args.indexOf("-x") + 1]
    .match(/Working directory for intermediate files: \*\*([^*]+)\*\*/)[1];
  const publishCommand = `node scripts/digest/publish-digest.mjs --spec ${draftDir}/spec.json`;
  const renderCommand = `node scripts/digest/tts-render.mjs --in ${draftDir}/transcript.txt --out ${SLUG}`;
  assert.deepEqual(launch.settings["amp.permissions"].map(rule => rule.tool),
    ["shell_command", "async_shell_command"]);
  for (const rule of launch.settings["amp.permissions"]) {
    assert.equal(rule.action, "allow");
    assert.equal(rule.matches.workdir, ctx.sandbox.repo);
    const matches = command => rule.matches.command.some(pattern => pattern.startsWith("/")
      ? new RegExp(pattern.slice(1, -1), "m").test(command) : pattern === command);
    for (const command of ["printf 'digest-shell-ok\\n'", publishCommand, renderCommand]) {
      assert.ok(matches(command), command);
    }
    for (const command of ["git push", "node scripts/digest/run.sh daily",
      publishCommand.replace(draftDir, "/other-run"), renderCommand.replace(draftDir, "/other-run"),
      renderCommand.replace(SLUG, "../../other"), `${publishCommand}; git push`,
      `${renderCommand} && id`, `${renderCommand}\nid`, `${renderCommand} | cat`,
      `id\n${renderCommand}`, `${publishCommand}\nid`, `id\n${publishCommand}`,
      renderCommand.replace(SLUG, "$(id)"), renderCommand.replace(SLUG, "`id`")]) {
      assert.ok(!matches(command), command);
    }
  }
  assert.equal(launch.env.DIGEST_WORK_DIR, undefined, "draft path is only used to scope launcher rules");
  assert.ok(launch.settings["amp.tools.enable"].includes("mcp__code_intel_copilot__get_item"));
  for (const tool of ["web_search", "read_web_page", "painter", "Task", "code_exec", "tool_search"]) {
    assert.ok(!launch.settings["amp.tools.enable"].includes(tool));
  }
  assert.ok(!launch.args.includes("--model"), "use the normal Amp model configuration");
  assert.ok(!launch.args.includes("--dangerously-skip-permissions"));
  assert.equal(await exists(launch.args[launch.args.indexOf("--settings-file") + 1]), false, "temporary settings are removed");
  assert.equal(await exists(launch.args[launch.args.indexOf("--mcp-config") + 1]), false, "temporary MCP config is removed");
  const amp = path.join(bin, "amp");
  const ampSource = await readFile(amp, "utf8");
  await unlink(recorded);
  await writeFile(amp, ampSource.replace("const settings =", "process.exit(1); const settings ="));
  const unavailable = await ctx.run(["daily"], {
    CLAUDE_BIN: "", DIGEST_SOURCE_DIR: source, CLAUDE_CONFIG_DIR: config, PATH: `${bin}:${process.env.PATH}`,
  }).done;
  assert.equal(unavailable.status, 1);
  assert.match(unavailable.stdout, /generator failed/);
  assert.equal(await exists(recorded), false, "a rejected launch must not retry another model");
  // A newer capped attempt invalidates earlier success even while it is recent.
  const incomplete = JSON.stringify({ ...poll, status: "incomplete" });
  await writeFile(amp, ampSource + `\nfs.writeFileSync(${JSON.stringify(statusFile)}, ${JSON.stringify(incomplete)});`);
  const before = git(ctx.sandbox.repo, "rev-parse", "HEAD");
  const becameStale = await ctx.run(["daily"], {
    CLAUDE_BIN: "", DIGEST_SOURCE_DIR: source, CLAUDE_CONFIG_DIR: config, PATH: `${bin}:${process.env.PATH}`,
  }).done;
  assert.equal(becameStale.status, 1, becameStale.stdout + becameStale.stderr);
  assert.match(becameStale.stdout, /source freshness check failed/);
  assert.equal(git(ctx.sandbox.repo, "rev-parse", "HEAD"), before);
  assert.equal(ctx.fake.stats.puts, 0);
});

test("normal Amp launches once for every cadence/track and never replays a failed generation", async (t) => {
  const ctx = await setup(t);
  const bin = path.join(ctx.sandbox.root, "bin");
  const source = path.join(ctx.sandbox.root, "source");
  const calls = path.join(ctx.sandbox.root, "calls.jsonl");
  await mkdir(bin);
  for (const file of ["node_modules/tsx/dist/cli.mjs", "src/mcp/server.ts"]) {
    await mkdir(path.dirname(path.join(source, file)), { recursive: true });
    await writeFile(path.join(source, file), "");
  }
  await writeFile(path.join(ctx.sandbox.repo, "scripts/digest/check-source.mjs"), "process.exit(0);\n");
  await writeFile(path.join(bin, "amp"), `#!/usr/bin/env node
    const fs = require('node:fs');
    const args = process.argv.slice(2);
    fs.appendFileSync(${JSON.stringify(calls)}, JSON.stringify(args) + '\\n');
    if (args.includes('--features') && args[args.indexOf('--features') + 1] !== '') process.exit(96);
    if (fs.existsSync(${JSON.stringify(path.join(ctx.sandbox.root, "late-quota"))})) {
      console.error('rate_limit_error');
      process.exit(1);
    }
  `, { mode: 0o755 });
  const modes = ["daily", "daily-general", "weekly", "weekly-general"];
  const overrides = {
    CLAUDE_BIN: "", DIGEST_SOURCE_DIR: source,
    PATH: `${bin}:${process.env.PATH}`,
  };
  const events = async () => (await readFile(calls, "utf8")).trim().split("\n").map(JSON.parse);
  for (let i = 0; i < modes.length; i++) {
    const result = await ctx.run([modes[i]], overrides).done;
    assert.equal(result.status, 0, result.stdout + result.stderr);
    const launched = await events();
    assert.equal(launched.length, i + 1);
    const args = launched.at(-1);
    assert.ok(!args.includes("--model"));
    assert.ok(!args.includes("--mode"));
    assert.equal(args[args.indexOf("--executor") + 1], "local");
    assert.ok(args[args.indexOf("-x") + 1].includes(`${modes[i]}-${DATE}`));
  }
  assert.equal(ctx.fake.stats.puts, 0);
  const before = git(ctx.sandbox.repo, "rev-parse", "HEAD");
  await writeFile(path.join(ctx.sandbox.root, "late-quota"), "");
  const failed = await ctx.run(["weekly-general"], overrides).done;
  assert.equal(failed.status, 1, failed.stdout + failed.stderr);
  assert.equal((await events()).length, 5, "no second model after any generator attempt");
  assert.equal(git(ctx.sandbox.repo, "rev-parse", "HEAD"), before);
  assert.equal(ctx.fake.stats.puts, 0);
});

test("r2: a run uploads, verifies, and commits the issue with its player", needsFfmpeg, async (t) => {
  const ctx = await setup(t, { extraEnv: { STUB_SLUG: SLUG } });
  const result = await ctx.run(["daily"]).done;
  assert.equal(result.status, 0, result.stdout + result.stderr);
  assert.equal(git(ctx.sandbox.repo, "log", "-1", "--format=%s"), `content(digest): daily ${DATE}`);
  const audio = readEntryAudio(ctx.committedEntry());
  assert.equal(audio.audioUrl, `/media/${KEY}`);
  assert.ok(audio.durationSec > 0);
  assert.equal(ctx.fake.stats.puts, 1);
  assert.deepEqual(ctx.fake.objects.get(KEY).body, await readFile(path.join(ctx.sandbox.spool, KEY)));
  assert.equal(await exists(path.join(ctx.sandbox.repo, PENDING_REL)), false);
});

test("r2: a run commits the reseeded concept assignments with the issue", needsFfmpeg, async (t) => {
  const ctx = await setup(t, { extraEnv: { STUB_SLUG: SLUG } });
  const result = await ctx.run(["daily"]).done;
  assert.equal(result.status, 0, result.stdout + result.stderr);
  const committed = git(ctx.sandbox.repo, "show", "--name-only", "--format=", "HEAD").split("\n");
  assert.ok(committed.includes(CONCEPT_ASSIGNMENTS_REL), committed.join("\n"));
  assert.deepEqual(JSON.parse(git(ctx.sandbox.repo, "show", `HEAD:${CONCEPT_ASSIGNMENTS_REL}`)), {
    [`digest:${SLUG}`]: { concept: "evaluation" },
  });
  assert.equal(git(ctx.sandbox.repo, "status", "--porcelain", "--", CONCEPT_ASSIGNMENTS_REL), "");
});

test("a run whose concept reseed fails commits nothing and says why", async (t) => {
  const ctx = await setup(t);
  await writeFile(
    path.join(ctx.sandbox.repo, ENTRY_REL),
    `---\ntitle: Written without publish\ncadence: daily\ndate: ${DATE}\nsummary: s\ntopics: [evals]\n---\n\nBody.\n`,
  );
  await writeFile(path.join(ctx.sandbox.repo, EXPLORERS_REL), "not json\n");
  const result = await ctx.run(["daily"]).done;
  assert.equal(result.status, 1, result.stdout + result.stderr);
  assert.match(result.stdout, /reseeding concept assignments failed, so nothing was staged or committed/);
  assert.equal(git(ctx.sandbox.repo, "log", "-1", "--format=%s"), "sandbox baseline");
  assert.equal(git(ctx.sandbox.repo, "diff", "--cached", "--name-only"), "");
});

test("r2: the credentials file wins over the caller's R2 variables, and the agent sees none of them", needsFfmpeg, async (t) => {
  const ctx = await setup(t, { extraEnv: { STUB_SLUG: SLUG } });
  const result = await ctx.run(["daily"], {
    R2_ACCOUNT_ID: "caller-account",
    R2_ACCESS_KEY_ID: "caller-key",
    R2_SECRET_ACCESS_KEY: "caller-secret",
    R2_BUCKET: "caller-bucket",
  }).done;
  assert.equal(result.status, 0, result.stdout + result.stderr);
  assert.equal(ctx.fake.stats.puts, 1);
  assert.equal(readEntryAudio(ctx.committedEntry()).audioUrl, `/media/${KEY}`);
  const [start] = await ctx.stubEvents();
  assert.deepEqual(start.r2Env, ["R2_ENV_FILE"]);
});

test("r2: the start drain attaches waiting audio before the agent runs", needsFfmpeg, async (t) => {
  const ctx = await setup(t, { extraEnv: { STUB_SLUG: SLUG, MEDIA_VERIFY_TIMEOUT_SEC: "1" } });
  ctx.fake.faults.public.set(KEY, { status: 404 });
  const failed = await ctx.run(["daily"]).done;
  assert.equal(failed.status, 1, failed.stdout + failed.stderr);

  ctx.fake.faults.public.delete(KEY);
  const next = await ctx.run(["daily"], { STUB_SLUG: "" }).done;
  assert.equal(next.status, 0, next.stdout + next.stderr);
  const starts = (await ctx.stubEvents()).filter((event) => event.event === "start");
  assert.deepEqual(starts.map((event) => event.staged), [[], [ENTRY_REL]]);
  assert.equal(readEntryAudio(ctx.committedEntry()).audioUrl, `/media/${KEY}`);
  assert.equal(await exists(path.join(ctx.sandbox.repo, PENDING_REL)), false);
});

test("r2: audio that fails verification ships text-only, exits 1 with a retry command, then attach-pending attaches it", needsFfmpeg, async (t) => {
  const ctx = await setup(t, { extraEnv: { STUB_SLUG: SLUG, MEDIA_VERIFY_TIMEOUT_SEC: "1" } });
  ctx.fake.faults.public.set(KEY, { status: 404 });
  const failed = await ctx.run(["daily"]).done;
  assert.equal(failed.status, 1, failed.stdout + failed.stderr);
  assert.match(failed.stdout, new RegExp(`PENDING ${SLUG}`));
  assert.match(failed.stdout, new RegExp(`url: +${ctx.fake.publicBase}/${KEY}`));
  assert.match(failed.stdout, /check: +status/);
  assert.match(failed.stdout, /retry: +MEDIA_BACKEND=r2 DIGEST_PUSH=1 \S+\/scripts\/digest\/run\.sh attach-pending/);
  assert.equal(git(ctx.sandbox.repo, "log", "-1", "--format=%s"), `content(digest): daily ${DATE}`);
  assert.deepEqual(readEntryAudio(ctx.committedEntry()), {});
  assert.equal(await exists(path.join(ctx.sandbox.repo, PENDING_REL)), true);

  ctx.fake.faults.public.delete(KEY);
  const attached = await ctx.run(["attach-pending"], { STUB_SLUG: "" }).done;
  assert.equal(attached.status, 0, attached.stdout + attached.stderr);
  assert.equal(git(ctx.sandbox.repo, "log", "-1", "--format=%s"), "content(digest): attach verified audio");
  assert.equal(readEntryAudio(ctx.committedEntry()).audioUrl, `/media/${KEY}`);
  assert.equal(await exists(path.join(ctx.sandbox.repo, PENDING_REL)), false);
  assert.equal(ctx.fake.stats.puts, 1);
  const events = await ctx.stubEvents();
  assert.equal(events.length, 2);
});

async function addOriginAndMediaWorktree(ctx) {
  const origin = path.join(ctx.sandbox.root, "origin.git");
  const mediaDir = path.join(ctx.sandbox.root, "website-media");
  git(ctx.sandbox.root, "init", "-q", "--bare", "-b", "main", origin);
  git(ctx.sandbox.repo, "remote", "add", "origin", origin);
  git(ctx.sandbox.repo, "push", "-q", "-u", "origin", "main");
  git(ctx.sandbox.repo, "branch", "media");
  git(ctx.sandbox.repo, "worktree", "add", "-q", mediaDir, "media");
  await writeFile(path.join(mediaDir, ".gitignore"), ".digest-runs/\n/scripts\n");
  git(mediaDir, "commit", "-q", "-am", "media branch tracks public/media");
  git(mediaDir, "push", "-q", "-u", "origin", "media");
  return { origin, mediaDir };
}

test("git: audio waits for the media deploy, ships text-only meanwhile, and attaches once it serves", needsFfmpeg, async (t) => {
  const ctx = await setup(t, {
    backend: "git",
    extraEnv: {
      STUB_SLUG: SLUG,
      DIGEST_PUSH: "1",
      MEDIA_VERIFY_TIMEOUT_SEC: "1",
      MEDIA_START_DRAIN_SEC: "1",
      MEDIA_DEPLOY_WAIT_SEC: "1",
    },
  });
  const { origin, mediaDir } = await addOriginAndMediaWorktree(ctx);
  const run = (args, overrides = {}) => ctx.run(args, { WEBSITE_MEDIA_DIR: mediaDir, ...overrides });

  const first = await run(["daily"]).done;
  assert.equal(first.status, 1, first.stdout + first.stderr);
  assert.match(first.stdout, new RegExp(`PENDING ${SLUG}`));
  assert.match(first.stdout, /retry: +MEDIA_BACKEND=git WEBSITE_MEDIA_DIR=\S+website-media DIGEST_PUSH=1 /);
  const pushedAudio = git(origin, "ls-tree", "--name-only", "media", `public/media/${KEY}`);
  assert.equal(pushedAudio, `public/media/${KEY}`);
  assert.deepEqual(readEntryAudio(git(origin, "show", `main:${ENTRY_REL}`)), {});

  const unpushed = { STUB_SLUG: "", DIGEST_PUSH: "0", MEDIA_DEPLOY_WAIT_SEC: "600" };
  const startedAt = Date.now();
  const notLive = await run(["attach-pending"], unpushed).done;
  assert.equal(notLive.status, 1, notLive.stdout + notLive.stderr);
  assert.ok(Date.now() - startedAt < 60_000, "attach-pending without a push waits only for the start drain");
  assert.match(notLive.stdout, /start drain: audio that did not verify within 1s stays pending/);

  const bytes = await readFile(path.join(mediaDir, "public", "media", KEY));
  ctx.fake.putObject(KEY, bytes);
  const second = await run(["attach-pending"], unpushed).done;
  assert.equal(second.status, 0, second.stdout + second.stderr);
  assert.equal(git(ctx.sandbox.repo, "log", "-1", "--format=%s"), "content(digest): attach verified audio");
  assert.equal(readEntryAudio(ctx.committedEntry()).audioUrl, `/media/${KEY}`);
  assert.deepEqual(readEntryAudio(git(origin, "show", `main:${ENTRY_REL}`)), {});
  assert.equal(await exists(path.join(ctx.sandbox.repo, PENDING_REL)), false);
  assert.equal(ctx.fake.stats.puts, 0);
});
