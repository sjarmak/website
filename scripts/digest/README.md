# Digest pipeline

Generates a navigable, filterable library of digest **newsletters + podcasts** on the
site (`/digest`). Two producers, one library:

- **Automated** — a local cron runs Amp through the digest-only launcher against the `code-intel-copilot` MCP,
  selects items, writes a newsletter + podcast, renders audio, and publishes. Daily
  (~12 min) and weekly (~45 min), each in two tracks:
  - **specialized** (`daily`, `weekly`) — deep on the site's core topics, ranked: agentic
    coding, evals, multi-agent orchestration, agent reliability (durable execution, Temporal
    and similar workflow engines, enterprise agent deployment), semantic governance &
    agentic analytics (semantic/metrics layers, governed definitions, schema linking,
    policy-aware query compilation), retrieval.
  - **general** (`daily-general`, `weekly-general`) — field-wide roundup selected by
    social signal (cross-source convergence) and utility; model launches and tooling
    announcements lead rather than getting filtered as "announcements".
- **Manual** — items you hand-pick in the code-intelligence-digest app publish through the
  same `publish-digest.mjs` spec, so they land in the same library. (See `sjai-vuh`.)

## Pieces

| File | Role |
|------|------|
| `generate.md` | Specialized-track prompt (runner fills `{{CADENCE}}`, `{{SLUG}}`, etc.). |
| `generate-general.md` | General-track prompt: recency sweep + convergence ranking, no topic whitelist. |
| `tts-render.mjs` | Transcript to chunked **local Kokoro TTS** (voice `af_heart`, speed 0.85, fully offline), then one MP3 in the media-branch worktree (`git`) or the local spool (`r2`). Prints `{"file", "audioUrl", "durationSec"}`. |
| `kokoro-render.py` | Python half of the renderer: runs inside the Kokoro venv, WAV per chunk. |
| `setup-kokoro.sh` | One-time venv setup for the local TTS (`~/.venvs/kokoro-tts`). |
| `publish-digest.mjs` | Validate an issue spec, write the `digest` collection entry without a player, stage it, and queue its audio as pending. Never uploads or verifies. |
| `audio-gate.mjs` | `drain`, `verify-staged`, `settle`, `status`: the verify-before-publish gate `run.sh` drives. `drop` removes one pending record by hand. |
| `pending-audio.mjs` | Records in `.digest-runs/pending-audio/<slug>.json` for audio that has not verified yet. |
| `entry-audio.mjs` | Adds or strips `audioUrl`/`durationSec` in an entry's frontmatter without touching other bytes. |
| `recent-coverage.mjs` | Repeat guard: list item URLs from recent same-cadence/track issues. |
| `run.sh` | Cron entry point: generate, push or upload audio, verify and attach it, commit, (optionally) push. |
| `launch-amp.sh` | A normal local Amp thread using the account's configured model, no premium features, dedicated tool settings and local-mirror MCP. `--check` inspects CLI/path availability only. |
| `check-source.mjs` | Local-only read-only source gate before generation and again before uploads/commits. |
| `../media/*.mjs` | Media keys, R2 config, immutable uploads (`store.mjs`), public URL verification (`verify.mjs`), and the media-branch backfill (`backfill.mjs`). |

### Repeat guard

Auto runs are stateless, so a loud post used to re-qualify day after day. Now `run.sh`
writes `recent-coverage.md` (item URLs from the last 7 days of dailies / 28 days of
weeklies, same cadence + track) into the work dir; the generate prompts forbid featuring
a listed URL, and `publish-digest.mjs` hard-rejects repeats when `DIGEST_REPEAT_GUARD_DAYS`
is set (run.sh sets it for all non-curated modes). Modern arXiv abstract, PDF and HTML
URLs, including versions and ADS arXiv mirrors, match by paper ID. Other URL matching
is exact after light normalization (fragment, `utm_*` params, trailing slash).
Cadence, track and date boundaries are unchanged. Curated and manual publishes are exempt.

The website side (collection, `/digest` pages, RSS) is already in the repo.

## Audio publishing

An issue's page and RSS item carry `audioUrl` only after that exact public URL has
served the exact bytes. A successful push or upload is not enough. The verifier
(`scripts/media/verify.mjs`) requires, against `MEDIA_PUBLIC_BASE/<key>`:

- `HEAD` returns 200 with `Content-Type` for the extension (`audio/mpeg` for MP3) and a
  `Content-Length` equal to the local file;
- `Range: bytes=0-1023` and the last-1 KB range return 206 with the matching bytes;
- a full `GET` hashes to the local file's sha256.

It retries with backoff until the phase that called it runs out of time (see
[Timing](#timing)).

`publish-digest.mjs` never uploads or verifies. It writes the issue without a player,
records the audio in `.digest-runs/pending-audio/<slug>.json` with check `queued`, and
always reports it as `pending`. `run.sh` does the rest under its lock: it pushes the
media branch (`git`) or uploads to the bucket (`r2`), verifies the public URL, and only
then adds `audioUrl` and `durationSec` to the entry. Re-publishing an issue keeps the
player already committed for it until the new audio verifies.

### Backends (`MEDIA_BACKEND`)

- **`git`** (default, today's path). `tts-render.mjs` writes into the media worktree.
  After `run.sh` pushes the `media` branch (only with `DIGEST_PUSH=1`), it waits up to
  `MEDIA_DEPLOY_WAIT_SEC` for the Render media deploy to serve the file and attaches
  the audio if it verifies in time.
- **`r2`**. `tts-render.mjs` writes into the spool (`DIGEST_SPOOL`, default
  `~/.local/share/sjarmak-media/spool`). After the agent finishes, `run.sh` uploads the
  file to the R2 bucket under its key, verifies the public URL, and attaches the audio.
  Keys are immutable: an upload is skipped when the bucket already holds identical
  bytes, and refused with check `conflict` when it holds different ones. Uploads use
  `If-None-Match: *`, so concurrent or retried runs cannot overwrite each other.
  Switch to `r2` only after `/media/*` routes to the bucket; before that, `/media/` URLs
  still reach the media branch and every upload would stay pending.

`r2` reads credentials only from `~/.config/sjarmak-media/r2.env` (override with
`R2_ENV_FILE`); it never falls back to `~/.aws` or any `AWS_*` variable. The file holds
dotenv `NAME=value` lines as `node --env-file` reads them (an `export ` prefix, quoted
values and trailing `#` comments are accepted):

```bash
R2_ACCOUNT_ID=<32-hex Cloudflare account id>
R2_ACCESS_KEY_ID=<R2 API token access key id>
R2_SECRET_ACCESS_KEY=<R2 API token secret>
R2_BUCKET=<bucket name>
```

`run.sh` checks only that the file is readable and never sources it. `audio-gate.mjs`
is the one process that loads it, through `node --env-file`, after `run.sh` removes any
`R2_*` variables the caller exported, so the file always wins. A missing variable stops
the run with exit 2 and names the variable without printing any value. The agent
(`amp -x`) runs with all four `R2_*` variables removed from its environment, so the
credentials never enter its context; it sees only `R2_ENV_FILE`, which is a path.

That keeps the secrets out of the agent's context, not out of its reach: `r2.env` stays
readable by every process running as `ds`, the agent's Bash tool included. Keep it
`chmod 600`, with a token scoped to Object Read & Write on that one bucket, so a leaked
key can reach nothing else.

### Timing

Each drain phase has its own budget in seconds. A value that is not a positive whole
number stops the run with exit 2 before it takes the lock.

| Variable | Default | Phase |
|----------|---------|-------|
| `MEDIA_START_DRAIN_SEC` | 60 | `git`: the drain at the start of every run |
| `MEDIA_DEPLOY_WAIT_SEC` | 1200 | `git`: the drain after pushing the media branch, which waits for the Render media deploy |
| `MEDIA_VERIFY_TIMEOUT_SEC` | 300 | `r2`: the drain at the start and the upload drain after the agent; both backends: the check of staged entries before commit |

Pending records drain concurrently against the phase deadline. Audio that misses it
stays pending, its issue stays text-only, and the run carries on. A drain that fails
outright (exit 2 or more) stops the run before anything is committed.

### Pending audio

When a run ends with audio still pending, the issue is already published as text, the
audio stays recorded in `.digest-runs/pending-audio/<slug>.json`, and `run.sh` exits 1
after printing one report per record:

```
[audio] PENDING daily-2026-10-16: the issue is published without a player until its audio verifies
  url:    https://www.sjarmak.ai/media/digests/daily-2026-10-16.mp3
  check:  status
  reason: ...
  file:   ...
  retry:  MEDIA_BACKEND=git WEBSITE_MEDIA_DIR=... DIGEST_PUSH=1 /home/ds/projects/website/scripts/digest/run.sh attach-pending
```

Every run, `attach-pending` included, drains pending audio before anything else, so
the next scheduled run usually attaches it. `run.sh attach-pending` does only that
step, without generating an issue. An `audioUrl` that reaches the index any other way
(for example written by hand) is checked the same way before commit and removed if it
does not verify.

Three checks cannot clear by waiting, so their report prints `fix:` in place of
`retry:`:

- `conflict`: R2 already holds different bytes under the key, and the published audio
  is unchanged. Give the issue a new slug and publish it again, or keep the published
  audio and drop the record.
- `entry`: the issue's entry does not exist. Publish the issue text, then run
  `attach-pending`, or drop the record.
- `record`: the record's `file` or `audioUrl` does not match what its key implies, for
  example after a hand edit. Drop it, or re-publish the issue, which rewrites it.

Dropping removes the record only. The audio file and any uploaded copy stay, and the
issue stays without a player. Run it under the lock:

```bash
cd /home/ds/projects/website && flock .digest-runs/run.lock node scripts/digest/audio-gate.mjs drop --slug <slug>
```

A record that cannot be parsed is reported as `UNREADABLE`, with the command that
removes it, and every run skips it until then.

### Locking

`run.sh` takes `.digest-runs/run.lock` before touching the repo, so overlapping cron
jobs and manual runs take turns. A run that waits longer than `DIGEST_LOCK_WAIT_SEC`
(default 3600) exits 75 and names the lock. A generator exit 75 stays a generator
failure; it is not reported as lock contention.

### Source freshness and launch isolation

The launcher uses `amp --executor local --features ""` with normal Amp model
configuration. It does not pin a Claude Code agent, maintain a quota report, probe
models, or select a fallback. It starts one generator per invocation; any failure
stops the run without replaying generation on another model. It needs neither a host
`claude` installation nor `CLAUDE_CONFIG_DIR`/`claude-1`.

Before enabling this launcher, verify that generated threads belong to the intended
workspace with Amp-billed inference blocked and use approved subscription or local
connections without token fees. Normal model selection alone does not guarantee zero
cost or choose a model with enough quota. Keep scheduled execution paused until
activation is approved. Unattended CLI generation and effective tool restrictions
still need validation before that switch.

The launcher retains Amp's stored login through `HOME` but strips inherited API
keys, account-router variables and settings overrides. It supplies a temporary
settings file rather than the host's permissive user settings, pins standard
execution without Fast/Plaid, and disables auto-updates for the invocation.
An explicit `--mcp-config` overrides the workspace's same-named code-intel server
with the local-primary, read-only launch; it does not remove other MCP servers.
The CLI config is a flat server map, not a `{mcpServers: ...}` wrapper. Tool names
use the normalized `mcp__code_intel_copilot__` prefix. The requested local allowlist
includes file/shell tools and five read-only code-intel tools. The launch prompt also
excludes web search, page reading, Painter, delegation, remote dispatch and ingestion
jobs; the runner, not the model, owns uploads/commits/pushes. These instructions are
not a security boundary. No blanket skip-permissions flag is used. `CLAUDE_FLAGS`
affects only a custom legacy `CLAUDE_BIN`, never the Amp launcher.

The temporary settings also authorize only the exact `digest-shell-ok` check and
the two documented Node helper commands in the current website working directory.
`run.sh` supplies its unique draft directory, so helper rules match that run's
`transcript.txt` and `spec.json`, not arbitrary paths or compound commands. These
are legacy `amp.permissions` rules: the installed December 4 CLI still honors
them but warns that they are deprecated. Revalidate the offline permission
evaluator and live headless helper execution before changing the CLI version;
do not replace them with a blanket shell allow or account-wide permission change.

This is **not an OS sandbox or a strict-MCP guarantee**. Amp can also load project,
remote and plugin configuration; shell tools run as the host user. Host metadata
inspection confirmed the corrected MCP schema, but also listed unrelated plugin
tools despite the allowlist; local enumeration does not prove which server-run tools
the model receives. Before activation, inspect the effective runtime tools
and provider connection and validate the read-only MCP and tool behavior in an
isolated checkout. `--check` does not do this or establish entitlement/quota. Do not
activate on help-only/fake-test evidence.

`check-source.mjs` reads the code-intel checkout's `.env.local` in a separate
process and uses its installed `pg` dependency. `DIGEST_SOURCE_DIR` defaults to
`/home/ds/projects/code-intelligence-digest`. Only `LOCAL_DATABASE_URL` with an
exact loopback hostname and no URL query options is accepted; no production
fallback is allowed. Checks use read-only transactions and five-second query
timeouts. The model receives neither that URL nor the R2 credentials.

Automated production runs require the local source's
`.local-state/ingest-status.json` to record a version-1, `local-primary`,
`inoreader` poll with status `complete` or `empty`. Both its completion and
source-window end must be within 36 hours. UTC timestamps must be valid, ordered
and not in the future. These checks run before any audio drain and again after
generation before uploads/commits; the database probe also re-reads the record.
A running, failed, skipped, incomplete, missing or malformed poll blocks publication,
even if an earlier successful poll was recent. A genuinely empty completed poll
does not block a quiet feed. A completed bounded window establishes poll freshness,
not gap-free historical ingestion coverage.

Neither the retired mirror watermark nor the latest inserted item establishes
poll freshness. The MCP's `COPILOT_DB_MODE=mirror` setting selects the **local
database**, despite the historical name; it does not require or restart the
retired Render-to-local mirror. Read-only PG options are defense in depth, not a
read-only database role or sandbox. Do not fabricate the poll record, bypass the
gate or broaden the digest window to fill a stalled feed.
After a post-generation check fails, local staged output may remain for review,
but the runner does not upload or commit it. `attach-pending` remains a separate
explicit audio-recovery action. A custom `CLAUDE_BIN` replaces this default
workflow and must supply equivalent source checks and account isolation itself.

### Moving `/media/` to R2

1. Create the bucket, attach `media.sjarmak.ai`, and write `r2.env`.
2. Copy the media branch into the bucket. The manifest records every object's sha256,
   and a rerun skips objects the bucket already holds with identical bytes:

   ```bash
   node scripts/media/backfill.mjs --dry-run
   node --env-file="$HOME/.config/sjarmak-media/r2.env" scripts/media/backfill.mjs \
     --manifest .digest-runs/backfill-manifest.json
   ```

3. Check the canary route with the same verifier (`--key` may repeat):

   ```bash
   node --env-file="$HOME/.config/sjarmak-media/r2.env" scripts/media/backfill.mjs \
     --manifest .digest-runs/canary-manifest.json \
     --key digests/daily-general-2026-10-14.mp3 --key digests/daily-2026-10-15.mp3 \
     --key digests/daily-general-2026-10-15.mp3 \
     --verify-base https://www.sjarmak.ai/media-canary
   ```

4. Point `/media/*` at the bucket in `render.yaml`, then set `MEDIA_BACKEND=r2` on the
   cron lines.
5. Rollback: drop `MEDIA_BACKEND` (back to `git`) and point `/media/*` back at
   `sjarmak-ai-media`. Audio published while on R2 lives only in the bucket and the
   spool, so commit the spool's new files into the media worktree before switching
   back.

CI (`scripts/checks/media-guard.mjs`) fails any push or pull request that adds or
changes files under `public/media/` on `main`.

## Prerequisites

- **Kokoro venv** — run `scripts/digest/setup-kokoro.sh` once (installs Kokoro-82M + CPU
  torch into `~/.venvs/kokoro-tts`; override with `KOKORO_VENV`). TTS is fully local and
  offline — no API key, no per-render cost. The first-ever render downloads the model
  weights into the Hugging Face cache.
- **`ffmpeg`** — required. `tts-render.mjs` uses it to concat the WAV chunks and encode
  the MP3 (24 kHz mono, 160k). `sudo apt install ffmpeg`.
- **Amp CLI** on cron's PATH, signed into the approved Amp account with an approved
  subscription or local provider connection, and the existing code-intel checkout with
  installed Node/tsx/pg. No host Claude profile is needed. Verify the thread's workspace,
  billing policy, effective provider route, tool configuration and permissions separately
  before enabling scheduled execution.
- **git push credentials** for this repo (only needed once you enable `DIGEST_PUSH=1`).
- **Media worktree** (`git` backend only): check out the `media` branch outside the site:

  ```bash
  git worktree add /home/ds/website-worktrees/media media
  ```

  `run.sh` exports its `public/media` directory as `WEBSITE_MEDIA_ROOT`, commits
  audio on `media`, then commits page content on `main`. It looks for the worktree at
  `~/website-worktrees/media` unless `WEBSITE_MEDIA_DIR` names another one.
- **R2 credentials** (`r2` backend only): `~/.config/sjarmak-media/r2.env`, see
  [Backends](#backends-media_backend).

## Step 0 — validate before scheduling (do this first)

First run the metadata-only check (no model request, credential read or DB query):

```bash
scripts/digest/launch-amp.sh --check
```

This does not validate subscription entitlement, effective tools or freshness.
With approval for local credential use and a local read-only DB query, run
`node scripts/digest/check-source.mjs`. Inspect nonsecret Amp provider metadata and
effective tools/configuration, then separately approve a bounded subscription/MCP
probe and generation validation. Do not use API/Amp-credit fallback if subscription
access is unavailable. Metadata reads do not require an inference-based
`model-providers check-access`; do not run that command without probe approval.

**`DIGEST_PUSH=0` is not a dry run:** generation can stage/commit locally and the R2
audio gate can upload. Do not run the following without authorization for those
effects, preferably against an isolated validation checkout and media target:

```bash
cd /home/ds/projects/website
DIGEST_PUSH=0 scripts/digest/run.sh daily
```

Then check:
- `src/content/digest/daily-<date>.md` was written and reads well.
- `/home/ds/website-worktrees/media/public/media/digests/daily-<date>.mp3` plays.
- The run exits 1 and lists the audio as pending: with push off, the media branch never
  reaches Render, so the issue stays text-only until a pushing run attaches it.
- `npx astro build` parses it; `npx astro dev` → open `/digest`.

If execution blocks on permission or MCP access, inspect the digest's dedicated
Amp settings and effective tool names; do not copy Claude CLI permission flags into
Amp or enable a blanket skip-permissions flag. Custom legacy `CLAUDE_BIN` callers
still receive `-p <prompt>` and `CLAUDE_FLAGS` and own equivalent safety checks.

## Schedule (after step 0 passes)

`crontab -e`. Runs are staggered, and the run lock serializes any that still overlap.
Each line sets `PATH` so cron finds `node`, `amp`, and `flock`. These are examples,
not authorization to install or rerun jobs. After separate activation approval and
validation, update **only the digest installation**; leave the models, mirror and
knowledge-sync launchers/settings unchanged. Do not add `CLAUDE_CONFIG_DIR` or
`AMP_API_KEY` to cron; the launcher uses the approved stored Amp login.

```cron
0  6 * * *  PATH=/home/ds/.local/bin:/home/ds/.nvm/versions/node/v22.22.2/bin:/usr/local/bin:/usr/bin:/bin MEDIA_BACKEND=r2 DIGEST_PUSH=1 /home/ds/projects/website/scripts/digest/run.sh daily          >> /home/ds/.digest-cron.log 2>&1
45 6 * * *  PATH=/home/ds/.local/bin:/home/ds/.nvm/versions/node/v22.22.2/bin:/usr/local/bin:/usr/bin:/bin MEDIA_BACKEND=r2 DIGEST_PUSH=1 /home/ds/projects/website/scripts/digest/run.sh daily-general  >> /home/ds/.digest-cron.log 2>&1
30 7 * * 1  PATH=/home/ds/.local/bin:/home/ds/.nvm/versions/node/v22.22.2/bin:/usr/local/bin:/usr/bin:/bin MEDIA_BACKEND=r2 DIGEST_PUSH=1 /home/ds/projects/website/scripts/digest/run.sh weekly         >> /home/ds/.digest-cron.log 2>&1
0  9 * * 1  PATH=/home/ds/.local/bin:/home/ds/.nvm/versions/node/v22.22.2/bin:/usr/local/bin:/usr/bin:/bin MEDIA_BACKEND=r2 DIGEST_PUSH=1 /home/ds/projects/website/scripts/digest/run.sh weekly-general >> /home/ds/.digest-cron.log 2>&1
```

These examples retain the existing R2 backend. For a git-media installation,
replace `MEDIA_BACKEND=r2` with `WEBSITE_MEDIA_DIR=...` instead.

Per-run logs land in `.digest-runs/`. Flip `DIGEST_PUSH=1` only when you're happy letting
each run publish to the live site automatically.

## Manual publish (ad-hoc)

```bash
WEBSITE_MEDIA_ROOT=/home/ds/website-worktrees/media/public/media \
  node scripts/digest/publish-digest.mjs --spec issue.json
WEBSITE_MEDIA_DIR=/home/ds/website-worktrees/media DIGEST_PUSH=1 \
  scripts/digest/run.sh attach-pending

MEDIA_BACKEND=r2 node scripts/digest/publish-digest.mjs --spec issue.json
MEDIA_BACKEND=r2 scripts/digest/run.sh attach-pending
```

`issue.json` matches the schema in `publish-digest.mjs` (`title`, `cadence`, `date`,
`summary`, `topics`, `items`, `highlights`, `bodyFile` or `body`, optional `audioFile`).
Leave `audioUrl` out: `publish-digest.mjs` copies `audioFile` into the media worktree
or spool, writes the entry without a player, and queues the audio; `run.sh
attach-pending` with the same backend settings pushes or uploads it, verifies it, and
adds `audioUrl`. `publish-digest.mjs` needs no R2 credentials, so do not give it
`--env-file`. A spec `audioUrl` without `audioFile` is passed through with a warning
and checked again by `run.sh` before commit.
