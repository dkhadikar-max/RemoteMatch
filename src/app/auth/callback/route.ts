import { NextRequest, NextResponse } from 'next/server';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { sanitizeRedirectPath } from '@/lib/auth/sanitize-redirect';
import { isAdminHost } from '@/lib/auth/admin-host';
import { SIGNUP_ANON_ID_COOKIE } from '@/lib/auth/signup-cookie';
import { recordFunnelEvent, validateFunnelEventBody } from '@/lib/funnel/events';

/**
 * Google sign-in return point.
 *
 * SECURITY BOUNDARY: accepts only a Supabase-issued PKCE `code` and exchanges
 * it through the SDK (which also needs the verifier cookie set by the browser
 * that started the flow). It never treats an email or user id from the URL as
 * identity, and `next` is limited to a same-origin path.
 */
export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl;

  // Behind Railway's proxy nextUrl.origin is the internal address
  // (localhost:8080), so build the public origin from the forwarded headers.
  const proto = req.headers.get('x-forwarded-proto');
  const host = req.headers.get('x-forwarded-host') ?? req.headers.get('host');
  const origin = proto && host ? `${proto}://${host}` : req.nextUrl.origin;

  const onAdminHost = isAdminHost(req.headers.get('host'));
  const failure = onAdminHost ? '/admin/login?error=signin' : '/login?role=candidate&error=signin';

  const code = searchParams.get('code');
  const supabase = await createSupabaseServerClient();
  if (!code || !supabase) {
    return NextResponse.redirect(`${origin}${failure}`);
  }

  const { data, error } = await supabase.auth.exchangeCodeForSession(code);
  if (error || !data.user) {
    return NextResponse.redirect(`${origin}${failure}`);
  }
  const user = data.user;

  let next = sanitizeRedirectPath(searchParams.get('next'));
  if (onAdminHost) {
    if (!next.startsWith('/admin')) next = '/admin';
  } else if (next.startsWith('/onboarding')) {
    // A returning user who pressed "Create account" shouldn't redo onboarding.
    // A read failure falls through to /onboarding, the safe default.
    try {
      const { data: profile } = await supabase
        .from('profiles')
        .select('onboarding_completed_at')
        .eq('id', user.id)
        .single();
      if (profile?.onboarding_completed_at) next = '/feed';
    } catch {
      // keep /onboarding
    }
  }

  const response = NextResponse.redirect(`${origin}${next}`);

  // Funnel: attribute a brand-new account (first sign-in is its creation) to
  // the anonymous landing visit. Never allowed to fail the sign-in.
  const anonymousId = req.cookies.get(SIGNUP_ANON_ID_COOKIE)?.value;
  if (anonymousId) {
    const created = Date.parse(user.created_at ?? '');
    const signedIn = Date.parse(user.last_sign_in_at ?? '');
    if (Math.abs(signedIn - created) < 10_000) {
      try {
        const validated = validateFunnelEventBody('signup_attributed', { anonymous_id: anonymousId });
        if (validated.ok) await recordFunnelEvent('signup_attributed', user.id, validated.fields);
      } catch (err) {
        console.error('signup_attributed not recorded', err instanceof Error ? err.message : err);
      }
    }
    response.cookies.set(SIGNUP_ANON_ID_COOKIE, '', { path: '/', maxAge: 0 });
  }

  return response;
}
