import assert from "node:assert/strict";
import { test } from "node:test";
import { assertSourceFreshness } from "../scripts/digest/check-source.mjs";

const now = Date.parse("2026-12-02T12:00:00Z");
const iso = (time) => new Date(time).toISOString();
const fresh = {
  version: 1, authority: "local-primary", source: "inoreader", status: "complete",
  startedAt: iso(now - 60_000), completedAt: iso(now),
  since: iso(now - 8 * 86400_000), until: iso(now - 60_000),
};

test("source freshness accepts complete and genuinely empty local polls, not mirror or insertion timestamps", () => {
  assert.doesNotThrow(() => assertSourceFreshness(fresh, now));
  assert.doesNotThrow(() => assertSourceFreshness({ ...fresh, status: "empty" }, now));
  assert.doesNotThrow(() => assertSourceFreshness({
    ...fresh, startedAt: iso(now - 36 * 3600_000), until: iso(now - 36 * 3600_000),
    completedAt: iso(now - 36 * 3600_000),
  }, now));
  for (const field of ["startedAt", "completedAt", "since", "until"]) {
    for (const value of [null, undefined, "invalid", now, iso(now + 1)]) {
      assert.throws(() => assertSourceFreshness({ ...fresh, [field]: value }, now), /digest blocked/);
    }
  }
  for (const status of ["running", "incomplete", "failed", "skipped", null]) {
    assert.throws(() => assertSourceFreshness({ ...fresh, status }, now), /digest blocked/);
  }
  for (const override of [
    { version: 2 }, { authority: "mirror" }, { source: "ads" },
    { until: iso(now - 36 * 3600_000 - 1) },
    { startedAt: iso(now - 36 * 3600_000 - 1), completedAt: iso(now - 36 * 3600_000 - 1), until: iso(now - 36 * 3600_000 - 1) },
    { since: fresh.until }, { startedAt: iso(now), completedAt: iso(now - 1) },
    { completedAt: iso(now - 120_000) },
  ]) {
    assert.throws(() => assertSourceFreshness({ ...fresh, ...override }, now), /digest blocked/);
  }
  assert.throws(() => assertSourceFreshness({ latestItem: new Date(now), itemsSyncedAt: new Date(now) }, now), /digest blocked/);
});
