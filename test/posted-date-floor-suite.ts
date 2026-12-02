/**
 * Ingestion posted-date floor (CATALOG_SYNC_MIN_POSTED_AT).
 * Pure functions plus a source check that both fetch loops apply the floor.
 * No network, no database.
 *
 * Run: npx tsx test/posted-date-floor-suite.ts
 */
import { readFileSync } from 'fs';
import { join } from 'path';
import { resolveMinPostedAtMs, applyPostedAtFloor } from '../src/lib/ingestion/freshness-gate';

let passed = 0;
let failed = 0;

function assert(condition: boolean, message: string) {
  if (condition) { passed++; console.log(`  ✓ PASS: ${message}`); }
  else { failed++; console.log(`  ✗ FAIL: ${message}`); }
}

function throws(fn: () => unknown): string | null {
  try { fn(); return null; } catch (e) { return (e as Error).message; }
}

const FLOOR = Date.UTC(2026, 10, 29); // 2026-11-29T00:00:00Z
const item = (publicationDate: string) => ({ publicationDate });

console.log('1. resolveMinPostedAtMs');
delete process.env.CATALOG_SYNC_MIN_POSTED_AT;
assert(resolveMinPostedAtMs() === null, 'env var unset -> no floor');
process.env.CATALOG_SYNC_MIN_POSTED_AT = '2026-11-29';
assert(resolveMinPostedAtMs() === FLOOR, 'env var is read when no argument is passed');
delete process.env.CATALOG_SYNC_MIN_POSTED_AT;
assert(resolveMinPostedAtMs('') === null, 'empty string -> no floor');
assert(resolveMinPostedAtMs('   ') === null, 'whitespace -> no floor');
assert(resolveMinPostedAtMs('2026-11-29') === FLOOR, 'date-only value is read as UTC midnight');
assert(resolveMinPostedAtMs(' 2026-11-29 ') === FLOOR, 'surrounding whitespace is trimmed');
assert(resolveMinPostedAtMs('2026-11-29T00:00:00Z') === FLOOR, 'full ISO timestamp is accepted');
assert(resolveMinPostedAtMs('2026-11-29T05:30:00+05:30') === FLOOR, 'offset timestamp is converted to UTC');
const bad = throws(() => resolveMinPostedAtMs('yesterday'));
assert(bad !== null && bad.includes('CATALOG_SYNC_MIN_POSTED_AT'), 'unparseable value throws (fails closed) and names the variable');
assert(throws(() => resolveMinPostedAtMs('2026-13-45')) !== null, 'impossible date throws');

console.log('\n2. applyPostedAtFloor');
{
  const all = [item('2020-01-01T00:00:00Z'), item('2026-11-29T00:00:00Z')];
  const r = applyPostedAtFloor(all, null);
  assert(r.kept === all && r.dropped === 0, 'null floor keeps everything (same array, nothing dropped)');
}
{
  const r = applyPostedAtFloor([item('2026-11-29T00:00:00.000Z')], FLOOR);
  assert(r.kept.length === 1 && r.dropped === 0, 'posting exactly at the floor is kept (inclusive)');
}
{
  const r = applyPostedAtFloor([item('2026-11-28T23:59:59.999Z')], FLOOR);
  assert(r.kept.length === 0 && r.dropped === 1, 'posting 1 ms before the floor is dropped');
}
{
  const r = applyPostedAtFloor([item('2026-11-30T10:00:00Z'), item('2026-12-02T00:00:00Z')], FLOOR);
  assert(r.kept.length === 2 && r.dropped === 0, 'postings after the floor are kept');
}
{
  const r = applyPostedAtFloor([item(''), item('not a date')], FLOOR);
  assert(r.kept.length === 0 && r.dropped === 2, 'missing or unparseable dates are dropped, never defaulted to fresh');
}
{
  const r = applyPostedAtFloor(
    [item('2026-10-01T00:00:00Z'), item('2026-11-29T08:00:00Z'), item(''), item('2026-11-30T00:00:00Z'), item('2025-01-01')],
    FLOOR
  );
  assert(r.kept.length === 2 && r.dropped === 3, 'mixed batch: 2 kept, 3 dropped');
  assert(r.kept.every((k) => Date.parse(k.publicationDate) >= FLOOR), 'every kept posting is on or after the floor');
}
{
  const r = applyPostedAtFloor([{ publicationDate: '2026-11-29T00:00:00Z', title: 'x', sourceId: 'a' }], FLOOR);
  assert(r.kept[0].title === 'x' && r.kept[0].sourceId === 'a', 'extra payload fields pass through untouched');
}

console.log('\n3. Both fetch loops apply the floor');
const root = join(__dirname, '..');
for (const file of ['src/lib/ingestion/catalog-sync.ts', 'src/lib/ingestion/career-page-sync.ts']) {
  const src = readFileSync(join(root, file), 'utf8');
  assert(src.includes('resolveMinPostedAtMs()'), `${file} resolves the floor before fetching`);
  assert(src.includes('applyPostedAtFloor(result.value, minPostedAtMs)'), `${file} filters each successful provider result`);
  assert(src.includes('successfulRaw.set(sourceKey, kept)') && !src.includes('successfulRaw.set(sourceKey, result.value)'), `${file} stores only the filtered postings`);
  const resolveAt = src.indexOf('resolveMinPostedAtMs()');
  const fetchAt = src.indexOf('Promise.allSettled(providers.map((p) => p.fetchJobs()))');
  assert(resolveAt > -1 && fetchAt > -1 && resolveAt < fetchAt, `${file} resolves the floor before any provider is called`);
}

console.log(`\n${passed} passed, ${failed} failed.`);
if (failed > 0) process.exitCode = 1;
