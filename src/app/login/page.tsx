'use client';

import React, { Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { ShieldCheck } from 'lucide-react';
import { GoogleSignInButton } from '@/components/auth/GoogleSignInButton';
import { sanitizeRedirectPath } from '@/lib/auth/sanitize-redirect';

function LoginContent() {
  const searchParams = useSearchParams();
  const redirectParam = searchParams?.get('redirect');
  const role = searchParams?.get('role') === 'employer' ? 'employer' : 'candidate';
  const failed = searchParams?.get('error') === 'signin';

  return (
    <div className="flex-1 flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-sm space-y-6">
        <div className="text-center space-y-1.5">
          <div className="mx-auto grid size-11 place-items-center rounded-2xl bg-[var(--red-soft)] text-[var(--red)]">
            <ShieldCheck size={20} />
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-[var(--ink)]">Sign in to RemoteMatch</h1>
          <p className="text-sm text-[var(--muted)]">Use your Google account.</p>
        </div>

        <div className="soft-card p-6 space-y-4 border border-[var(--line)]">
          <GoogleSignInButton
            next={sanitizeRedirectPath(redirectParam || (role === 'employer' ? '/employer' : '/feed'))}
            initialError={failed ? 'Google sign-in didn’t finish. Please try again.' : null}
          />

          <p className="text-center text-sm text-[var(--muted)]">
            New here?{' '}
            <Link href={"/signup?role=" + role + "&redirect=" + encodeURIComponent(redirectParam || (role === "employer" ? "/employer" : "/onboarding"))} className="font-semibold text-[var(--red)] hover:underline">
              Create an account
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

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="flex-1 flex items-center justify-center p-12">
          <div className="size-6 animate-spin rounded-full border-2 border-[var(--red)] border-t-transparent" />
        </div>
      }
    >
      <LoginContent />
    </Suspense>
  );
}
