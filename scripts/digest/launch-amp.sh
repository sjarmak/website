#!/usr/bin/env bash
# Digest-only Amp launch using a subscription linked to Amp, not host Claude auth.
set -euo pipefail
HERE="$(dirname "$(readlink -f "$0")")"
SOURCE="${DIGEST_SOURCE_DIR:-/home/ds/projects/code-intelligence-digest}"
AMP="$(command -v amp)"
[ -f "$SOURCE/node_modules/tsx/dist/cli.mjs" ] && [ -f "$SOURCE/src/mcp/server.ts" ] || {
  echo '[digest] local code-intel MCP installation is missing' >&2; exit 2;
}
if [ "${1:-}" = "--check" ]; then
  "$AMP" --version
  "$AMP" --mode external-agent:claude-code --features model:claude-sonnet-5-5 --executor local --help >/dev/null
  echo '[digest] Amp CLI and local MCP paths exist; linked subscription, tool isolation and source freshness NOT checked'
  exit 0
fi
[ "$#" = 1 ] && [ -n "$1" ] || { echo 'usage: launch-amp.sh <prompt> | --check' >&2; exit 2; }
node "$HERE/check-source.mjs"
WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT
node --input-type=module - "$SOURCE" "$(command -v node)" "$WORK/mcp.json" >"$WORK/settings.json" <<'JS'
import { writeFileSync } from "node:fs";
const [source, node, mcpPath] = process.argv.slice(2);
// CLI config outranks workspace config for this server; it still merges others.
writeFileSync(mcpPath, JSON.stringify({"code-intel-copilot": {
  command: node,
  args: [`${source}/node_modules/tsx/dist/cli.mjs`, `${source}/src/mcp/server.ts`],
  env: {COPILOT_DB_MODE: "mirror", PGOPTIONS: "-c default_transaction_read_only=on"},
}}));
const escape = value => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
// Absolute boundaries: the CLI's regex matcher treats ^/$ as line boundaries.
const exact = pattern => `/(?<![\\s\\S])${pattern}(?![\\s\\S])/`;
const commands = [exact(escape("printf 'digest-shell-ok\\n'"))];
const work = process.env.DIGEST_WORK_DIR;
if (work) {
  commands.push(
    exact(`node scripts/digest/tts-render\\.mjs --in ${escape(work)}/transcript\\.txt --out [a-z0-9-]+`),
    exact(escape(`node scripts/digest/publish-digest.mjs --spec ${work}/spec.json`)),
  );
}
console.log(JSON.stringify({
  "amp.dangerouslyAllowAll": false,
  // Installed CLI still honors these deprecated rules; never grant all shell calls.
  "amp.permissions": ["shell_command", "async_shell_command"].map(tool => ({
    tool, action: "allow", matches: {command: commands, workdir: process.cwd()},
  })),
  "amp.updates.mode": "disabled",
  "amp.skills.disableClaudeCodeSkills": true,
  "amp.skills.disableGlobalAgentsSkills": true,
  "amp.tools.enable": [
    "Read", "create_file", "edit_file", "apply_patch",
    // Amp dispatches model-facing shell_command through this canonical name.
    "async_shell_command",
    "shell_command", "shell_command_status", "shell_command_kill",
    ...["search_items", "semantic_search_items", "aggregate_items", "get_item", "mirror_status"]
      .map(tool => `mcp__code_intel_copilot__${tool}`),
  ],
}));
JS
# Keep Amp's stored login through HOME, but not inherited provider keys, account
# routers, settings overrides or R2 credentials. This is not an OS sandbox.
env -i HOME="$HOME" USER="${USER:-ds}" PATH="$PATH" \
  DIGEST_CRON="${DIGEST_CRON:-1}" DIGEST_REPEAT_GUARD_DAYS="${DIGEST_REPEAT_GUARD_DAYS:-0}" \
  MEDIA_BACKEND="${MEDIA_BACKEND:-git}" WEBSITE_MEDIA_ROOT="${WEBSITE_MEDIA_ROOT:-}" \
  DIGEST_SPOOL="${DIGEST_SPOOL:-$HOME/.local/share/sjarmak-media/spool}" \
  KOKORO_VENV="${KOKORO_VENV:-$HOME/.venvs/kokoro-tts}" \
  "$AMP" --settings-file "$WORK/settings.json" --mcp-config "$WORK/mcp.json" --no-ide --no-notifications \
  --executor local --mode external-agent:claude-code --features model:claude-sonnet-5-5 \
  -x "Use only local file/shell tools and the five read-only code-intel MCP tools for this task. Do not use web search, page-reading, Painter, delegation or remote tool dispatch. Do not start ingestion, scoring or embedding jobs, or commit, upload, push or deploy; the runner handles publication.
Use file tools to read and write drafts. Run the specified rendering/publishing commands individually and exactly as written from the website working directory, without shell wrappers or extra arguments.

$1"
