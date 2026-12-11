import type { NextRequest } from 'next/server';
import { handleSupabaseSessionProxy } from '@/lib/supabase/middleware';

export async function proxy(request: NextRequest) {
  return handleSupabaseSessionProxy(request);
}

export const config = {
  matcher: ['/login', '/register', '/forgot-password', '/dashboard/:path*'],
};
