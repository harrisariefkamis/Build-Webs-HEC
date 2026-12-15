import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';
import { cookies } from 'next/headers';
import { getSupabaseConfig } from '@/lib/supabase/config';

export const runtime = 'nodejs';

function getSafeNext(rawNext: string | null): string {
  if (!rawNext) return '/dashboard';
  // reject absolute URLs / protocol-relative URLs
  if (rawNext.startsWith('//') || /^[a-zA-Z]+:\/\//i.test(rawNext)) {
    return '/dashboard';
  }
  // ensure it starts with /
  if (!rawNext.startsWith('/')) {
    return '/dashboard';
  }
  return rawNext;
}

export async function GET(request: NextRequest) {
  const url = new URL(request.url);
  const origin = url.origin;
  const code = url.searchParams.get('code');
  const next = getSafeNext(url.searchParams.get('next'));

  const config = getSupabaseConfig();
  if (!config) {
    return NextResponse.redirect(`${origin}/login?error=auth_not_configured`);
  }

  const cookieStore = await cookies();
  const supabase = createServerClient(config.url, config.key, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value, options }) => {
          cookieStore.set(name, value, options);
        });
      },
    },
  });

  if (!code) {
    return NextResponse.redirect(
      `${origin}/login?error=auth_callback_failed&message=Kode%20verifikasi%20tidak%20ditemukan`,
    );
  }

  const { error } = await supabase.auth.exchangeCodeForSession(code);

  if (error) {
    return NextResponse.redirect(
      `${origin}/login?error=auth_callback_failed&message=${encodeURIComponent(
        error.message,
      )}`,
    );
  }

  // safe redirect – next is already validated to be a relative internal path
  return NextResponse.redirect(`${origin}${next}`);
}
