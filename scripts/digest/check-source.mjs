#!/usr/bin/env node
// Validate a completed local-primary poll. Never fall back to Render or mirror state.
import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import path from "node:path";
import { pathToFileURL } from "node:url";

export function assertSourceFreshness(poll, now = Date.now()) {
  if (poll?.version !== 1 || poll.authority !== "local-primary" || poll.source !== "inoreader" ||
      !["complete", "empty"].includes(poll.status)) {
    throw new Error("source freshness: a complete local-primary Inoreader poll is required; digest blocked");
  }
  const times = [poll.startedAt, poll.completedAt, poll.since, poll.until].map(value =>
    typeof value === "string" && value.endsWith("Z") ? Date.parse(value) : NaN);
  const [startedAt, completedAt, since, until] = times;
  const maxAge = 36 * 60 * 60_000;
  if (times.some(time => !Number.isFinite(time) || time > now) ||
      startedAt > completedAt || since >= until || until > completedAt ||
      now - completedAt > maxAge || now - until > maxAge) {
    throw new Error("source freshness: local poll timestamps are invalid or older than 36 hours; digest blocked");
  }
}

export async function checkSource(sourceDir) {
  const statusFile = path.join(sourceDir, ".local-state", "ingest-status.json");
  assertSourceFreshness(JSON.parse(await readFile(statusFile, "utf8")));
  // Load only in this child process; no connection string is logged or sent to the model.
  // Match the MCP's local-primary URL, not a caller's different LOCAL_DATABASE_URL.
  delete process.env.LOCAL_DATABASE_URL;
  process.loadEnvFile(path.join(sourceDir, ".env.local"));
  const raw = process.env.LOCAL_DATABASE_URL;
  if (!raw) throw new Error("source freshness: LOCAL_DATABASE_URL is required; no remote fallback");
  const url = new URL(raw);
  if (!["postgres:", "postgresql:"].includes(url.protocol) ||
      !["localhost", "127.0.0.1", "[::1]"].includes(url.hostname) || url.search) {
    throw new Error("source freshness: require a loopback Postgres URL without query options");
  }
  const require = createRequire(path.join(sourceDir, "package.json"));
  const { Client } = require("pg");
  const client = new Client({
    connectionString: raw,
    ssl: false,
    connectionTimeoutMillis: 5000,
    query_timeout: 5000,
    statement_timeout: 5000,
    options: "-c default_transaction_read_only=on",
  });
  try {
    await client.connect();
    await client.query("BEGIN READ ONLY");
    await client.query("SELECT 1");
    await client.query("ROLLBACK");
    // A new running/failed attempt must not hide behind an earlier successful poll.
    assertSourceFreshness(JSON.parse(await readFile(statusFile, "utf8")));
    console.log("[digest] local-primary database is reachable and its completed poll is fresh");
  } finally {
    await client.end();
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  checkSource(process.env.DIGEST_SOURCE_DIR || "/home/ds/projects/code-intelligence-digest").catch(() => {
    // Driver errors can contain connection details. Keep them out of cron/model logs.
    console.error("[digest] source freshness check failed: require a reachable local database and a complete local-primary poll within 36 hours; nothing published");
    process.exitCode = 1;
  });
}
