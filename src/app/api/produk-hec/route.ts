import { NextResponse } from 'next/server';
import {
  getProductCatalog,
  parseProductFilters,
} from '@/lib/supabase/queries/produk-hec';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const parsed = parseProductFilters(new URL(request.url).searchParams);

  if ('error' in parsed) {
    return NextResponse.json({ error: parsed.error }, { status: 400 });
  }

  try {
    const catalog = await getProductCatalog(parsed.filters);
    return NextResponse.json(catalog, {
      headers: { 'Cache-Control': 'no-store' },
    });
  } catch (error) {
    console.error('Unable to load HEC product catalog.', error);
    return NextResponse.json(
      { error: 'Katalog produk belum dapat dimuat. Silakan coba kembali.' },
      { status: 500 },
    );
  }
}
