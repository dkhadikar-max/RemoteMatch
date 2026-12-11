'use client';

import { getSupabaseBrowserClient } from '@/lib/supabase/browser';
import { getOrCreateAnonymousId } from '@/lib/funnel/anonymous-id';
import { clearLocalUserData } from '@/lib/db/local-cache';
import { SIGNUP_ANON_ID_COOKIE } from '@/lib/auth/signup-cookie';

/**
 * Google sign-in is the only way in (product direction, 2026-12-11: "use gmail
 * signin no otp"). There are no passwords and no emailed codes, so the app
 * needs no outbound auth email at all. Supabase Auth remains the identity and
 * session system; Google verifies the address, which satisfies the
 * verified-account invariant (email_confirmed_at is set by Supabase).
 *
 * Flow: signInWithGoogle() -> Google -> Supabase -> /auth/callback?code=...
 * (PKCE; the server exchanges the code and sets the session cookie).
 * Sign-up and sign-in are the same action.
 */

export interface AuthFlowResult {
  success: boolean;
  /** User-safe message — never the raw Supabase error text. */
  error?: string;
}

/** Leaves the page for Google. `next` is where /auth/callback sends the user
 *  afterwards; the callback re-validates it, so it is never trusted. */
export async function signInWithGoogle(next: string): Promise<AuthFlowResult> {
  const supabase = getSupabaseBrowserClient();
  if (!supabase) return { success: false, error: 'Service not configured.' };

  // Lets the callback link a brand-new account to its anonymous landing visit.
  // A cookie because localStorage is invisible to the server route.
  const anonymousId = getOrCreateAnonymousId();
  if (anonymousId) {
    const secure = window.location.protocol === 'https:' ? '; Secure' : '';
    document.cookie = `${SIGNUP_ANON_ID_COOKIE}=${encodeURIComponent(anonymousId)}; Path=/; Max-Age=600; SameSite=Lax${secure}`;
  }

  const { error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}`,
      queryParams: { prompt: 'select_account' },
    },
  });

  if (error) return { success: false, error: 'Couldn’t start Google sign-in — please try again.' };
  return { success: true };
}

export async function signOutCurrentSession(): Promise<void> {
  try {
    await getSupabaseBrowserClient()?.auth.signOut();
  } finally {
    // The next person on this browser must not see this profile or resume text.
    clearLocalUserData();
  }
}
