'use client';

import React, { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { ShieldCheck } from 'lucide-react';
import { GoogleSignInButton } from '@/components/auth/GoogleSignInButton';

/**
 * Same Google sign-in as the consumer app — Supabase Auth stays the one
 * identity system. Authorization (is this account an active admin?) is a
 * SEPARATE, server-side check that runs on every subsequent request, not
 * something this page decides — signing in only proves "a real, verified
 * RemoteMatch account". If middleware.ts redirected here with ?forbidden=1
 * (a verified-but-non-admin session hit /admin/**), that's surfaced plainly.
 */
function AdminLoginContent() {
  const searchParams = useSearchParams();
  const error = searchParams?.get('forbidden') === '1'
    ? 'That account is signed in, but is not authorized for admin access.'
    : searchParams?.get('error') === 'signin'
      ? 'Google sign-in didn’t finish. Please try again.'
      : null;

  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <div className="w-full max-w-sm space-y-6">
        <div className="space-y-1.5 text-center">
          <div className="mx-auto grid size-11 place-items-center rounded-2xl bg-[var(--red-soft)] text-[var(--red)]">
            <ShieldCheck size={20} />
          </div>
          <h1 className="text-xl font-bold text-[var(--ink)]">RemoteMatch Admin</h1>
          <p className="text-xs text-[var(--muted)]">Sign in with your admin Google account.</p>
        </div>

        <div className="soft-card space-y-4 border border-[var(--line)] p-6">
          <GoogleSignInButton next="/admin" initialError={error} />
        </div>
      </div>
    </div>
  );
}

export default function AdminLoginPage() {
  return (
    <Suspense fallback={null}>
      <AdminLoginContent />
    </Suspense>
  );
}
