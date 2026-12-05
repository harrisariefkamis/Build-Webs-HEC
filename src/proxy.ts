import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { getSupabaseConfig } from "@/lib/supabase/config";

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const isDashboardRoute =
    pathname === "/dashboard" || pathname.startsWith("/dashboard/");
  const isRegisterRoute = pathname === "/register";
  const config = getSupabaseConfig();

  if (!config) {
    return isDashboardRoute
      ? NextResponse.redirect(new URL("/login", request.url))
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
    return redirectWithSessionCookies(request, supabaseResponse, "/login");
  }

  if (isRegisterRoute && hasVerifiedSession) {
    return redirectWithSessionCookies(request, supabaseResponse, "/");
  }

  return supabaseResponse;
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

  for (const headerName of ["cache-control", "expires", "pragma"]) {
    const headerValue = response.headers.get(headerName);
    if (headerValue) redirectResponse.headers.set(headerName, headerValue);
  }

  return redirectResponse;
}

export const config = {
  matcher: ["/login", "/register", "/forgot-password", "/dashboard/:path*"],
};
