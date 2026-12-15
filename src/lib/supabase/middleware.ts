import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';
import { getSupabaseConfig } from './config';

export async function handleSupabaseSessionProxy(request: NextRequest) {
  const { pathname, searchParams } = request.nextUrl;
  const isDashboardRoute =
    pathname === '/dashboard' || pathname.startsWith('/dashboard/');
  const isRegisterRoute = pathname === '/register';
  const isLoginRoute = pathname === '/login';
  const isForgotPasswordRoute = pathname === '/forgot-password';
  const isAuthPageRoute =
    isLoginRoute || isRegisterRoute || isForgotPasswordRoute;
  const isAuthCallback =
    searchParams.has('code') || searchParams.get('type') === 'recovery';

  const config = getSupabaseConfig();

  if (!config) {
    return isDashboardRoute
      ? NextResponse.redirect(
          new URL(`/login?next=${encodeURIComponent(pathname)}`, request.url),
        )
      : NextResponse.next({ request });
  }

  let supabaseResponse = NextResponse.next({ request });
  const supabase = createServerClient(config.url, config.key, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet, headers) {
        cookiesToSet.forEach(({ name, value }) =>
          request.cookies.set(name, value),
        );
        supabaseResponse = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) =>
          supabaseResponse.cookies.set(name, value, options),
        );
        Object.entries(headers).forEach(([name, value]) =>
          supabaseResponse.headers.set(name, value),
        );
      },
    },
  });

  const { data, error } = await supabase.auth.getClaims();
  const hasVerifiedSession = !error && Boolean(data?.claims.sub);

  if (isDashboardRoute && !hasVerifiedSession) {
    return redirectWithSessionCookies(
      request,
      supabaseResponse,
      `/login?next=${encodeURIComponent(pathname)}`,
    );
  }

  if (isAuthPageRoute && hasVerifiedSession && !isAuthCallback) {
    return redirectWithSessionCookies(
      request,
      supabaseResponse,
      getSafeNextPath(searchParams.get('next'), request.url),
    );
  }

  return supabaseResponse;
}

function getSafeNextPath(rawNext: string | null, baseUrl: string): string {
  if (!rawNext) return '/';

  try {
    const target = new URL(rawNext, baseUrl);
    const base = new URL(baseUrl);

    if (target.origin !== base.origin) {
      return '/';
    }

    if (
      target.pathname === '/login' ||
      target.pathname === '/register' ||
      target.pathname === '/forgot-password'
    ) {
      return '/';
    }

    return `${target.pathname}${target.search}${target.hash}`;
  } catch {
    return '/';
  }
}

function redirectWithSessionCookies(
  request: NextRequest,
  response: NextResponse,
  path: string,
) {
  const redirectResponse = NextResponse.redirect(new URL(path, request.url));
  response.cookies
    .getAll()
    .forEach((cookie) => redirectResponse.cookies.set(cookie));

  for (const headerName of ['cache-control', 'expires', 'pragma']) {
    const headerValue = response.headers.get(headerName);
    if (headerValue) redirectResponse.headers.set(headerName, headerValue);
  }

  return redirectResponse;
}
