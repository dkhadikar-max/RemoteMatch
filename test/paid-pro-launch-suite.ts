/**
 * Paid-Pro launch changes, offline: the RAZORPAY_PURCHASES_OPEN switch and the
 * browser data cleared on sign-out. No network, database or Razorpay calls.
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { SupabaseClient } from '@supabase/supabase-js';
import { arePurchasesOpen, mayStartPurchase } from '../src/lib/billing/purchase-access';
import { clearLocalUserData, LOCAL_USER_DATA_KEYS } from '../src/lib/db/local-cache';

let passed = 0;
let failed = 0;
function assert(ok: boolean, name: string) {
  if (ok) passed++;
  else failed++;
  console.log(`  ${ok ? '✓ PASS' : '✗ FAIL'}: ${name}`);
}

/** Answers the one query chain both lookups use, honouring the revoked_at filter. */
function fakeDb(row: { revoked_at: string | null } | null, failure?: 'error' | 'throw'): SupabaseClient {
  let activeOnly = false;
  const chain = {
    select: () => chain,
    eq: () => chain,
    is: () => ((activeOnly = true), chain),
    maybeSingle: async () => {
      if (failure === 'throw') throw new Error('network down');
      if (failure === 'error') return { data: null, error: { code: '42P01', message: 'missing' } };
      const data = row && !(activeOnly && row.revoked_at) ? { user_id: 'u', ...row } : null;
      return { data, error: null };
    },
  };
  return { from: () => chain } as unknown as SupabaseClient;
}

async function main() {
  console.error = () => {};
  const granted = { revoked_at: null };
  const revoked = { revoked_at: '2026-01-01T00:00:00Z' };

  console.log('switch');
  assert(arePurchasesOpen('true') && arePurchasesOpen(' TRUE '), '"true" opens purchases');
  for (const raw of [undefined, '', 'false', '1', 'yes']) assert(!arePurchasesOpen(raw), `${JSON.stringify(raw)} stays invite-only`);

  console.log('invite-only (default)');
  assert((await mayStartPurchase(fakeDb(null), 'u', false)) === false, 'no grant → blocked');
  assert((await mayStartPurchase(fakeDb(granted), 'u', false)) === true, 'active grant → allowed');
  assert((await mayStartPurchase(fakeDb(revoked), 'u', false)) === false, 'revoked grant → blocked');

  console.log('open');
  assert((await mayStartPurchase(fakeDb(null), 'u', true)) === true, 'ordinary account → allowed');
  assert((await mayStartPurchase(fakeDb(granted), 'u', true)) === true, 'granted account → allowed');
  assert((await mayStartPurchase(fakeDb(revoked), 'u', true)) === false, 'revoked account → still blocked');
  assert((await mayStartPurchase(fakeDb(null, 'error'), 'u', true)) === false, 'lookup error → blocked');
  assert((await mayStartPurchase(fakeDb(null, 'throw'), 'u', true)) === false, 'lookup throws → blocked');

  console.log('sign-out');
  const removed: string[] = [];
  clearLocalUserData({ removeItem: (k: string) => void removed.push(k) });
  assert(Object.values(LOCAL_USER_DATA_KEYS).every((k) => removed.includes(k)), 'profile, swipes and applications are removed');
  let threw = false;
  try {
    clearLocalUserData({ removeItem: () => { throw new Error('blocked'); } });
  } catch {
    threw = true;
  }
  assert(!threw, 'blocked storage does not break sign-out');
  const flow = readFileSync(join(__dirname, '..', 'src/lib/auth/auth-flow.ts'), 'utf8');
  assert(/finally \{[^}]*clearLocalUserData\(\);/.test(flow.slice(flow.indexOf('signOutCurrentSession'))), 'sign-out clears even if the auth call fails');

  console.log(`\n${passed} passed, ${failed} failed.`);
  process.exit(failed ? 1 : 0);
}

main();
