'use client';

import React, { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { ShieldCheck } from 'lucide-react';
import { GoogleSignInButton } from '@/components/auth/GoogleSignInButton';
import { sanitizeRedirectPath } from '@/lib/auth/sanitize-redirect';

function SignupContent() {
  const searchParams = useSearchParams();
  const role = searchParams.get('role') === 'employer' ? 'employer' : 'candidate';
  const redirect = sanitizeRedirectPath(searchParams.get('redirect') || (role === 'employer' ? '/employer' : '/onboarding'));

  return (
    <div className="flex-1 flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-sm space-y-6">
        <div className="text-center space-y-1.5">
          <div className="mx-auto grid size-11 place-items-center rounded-2xl bg-[var(--red-soft)] text-[var(--red)]">
            <ShieldCheck size={20} />
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-[var(--ink)]">Create your account</h1>
          <p className="text-sm text-[var(--muted)]">Use your Google account. No password needed.</p>
        </div>

        <div className="soft-card p-6 space-y-4 border border-[var(--line)]">
          <GoogleSignInButton next={redirect} />

          <p className="text-center text-sm text-[var(--muted)]">
            Already have an account?{' '}
            <Link href={"/login?role=" + role + "&redirect=" + encodeURIComponent(redirect)} className="font-semibold text-[var(--red)] hover:underline">
              Sign in
            </Link>
          </p>
        </div>

        <p className="text-center text-sm text-[var(--muted)]">
          <Link href="/privacy" className="underline hover:text-[var(--ink)]">Privacy Policy</Link>
        </p>
      </div>
    </div>
  );
}

export default function SignupPage() {
  return <Suspense fallback={<div className="p-12 text-center text-sm text-[var(--muted)]">Loading…</div>}><SignupContent /></Suspense>;
}
