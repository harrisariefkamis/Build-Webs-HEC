# Haliyora English Course — Arsitektur Produk, Dashboard & Integrasi

Dokumen arsitektur utama untuk platform **Haliyora English Course (HEC)** pada
Next.js 16 App Router, React 19, TypeScript, dan Supabase. Rincian lengkap
arsitektur Auth, User-Account Dashboard, Journey Lab SQL, dan RAG juga tersedia
di [`docs/design.md`](./docs/design.md).

## Ringkasan Modul Utama

1. **Halaman Publik & Navbar (`src/app/components/site-header.tsx`)**:
   - Submenu **Paket Belajar** digabungkan ke dalam dropdown **Promo**.
   - Tautan **Dashboard** (`/dashboard`) dan **Masuk** (`/login`) tersedia di navbar utama serta di halaman `/login`, `/register`, dan `/forgot-password`.
2. **User-Account Dashboard (`/dashboard/*`)**:
   - Sidebar vertikal kiri dengan logo `public/icon/logo-2-webs-HEC.png` (Homepage + maskot `/icon-logo-H.png`, Journey Lab, Dictionary, My Class, Program, Challenge, My Certificate, Promo, Redeem Voucher, Tentang Kami).
   - Header kanan atas dengan keranjang `hec-product-cart`, Poin Belajar, dan menu Akun (Poin Belajar, 2FA Supabase MFA, Keamanan Akun, Change Password, FAQ, Sign Out).
   - Tracking otomatis Radar Skill & Poin Belajar pada [`docs/supabase-user-dashboard.sql`](./docs/supabase-user-dashboard.sql).
3. **Asisten Layanan Pelanggan & FAQ (`src/app/components/cs-chat-widget.tsx`)**:
   - Widget mengambang kanan bawah dengan maskot `/icon-logo-H.png`, gelembung sapaan, tab **Chat CS** (`POST /api/cs-chat` → RAG service `pgvector` `hec_knowledge_chunks`), dan tab **FAQ Cepat**.
4. **Katalog Produk HEC (`/produk-hec/katalog`)**:
   - Query baca-saja `GET /api/produk-hec` terhadap tabel `public.products` dan `public.product_categories` (`docs/supabase-products.sql`), disertai fallback pratinjau lokal dan keranjang pemesanan WhatsApp (`hec-product-cart`).

## Keamanan dan Konfigurasi Lingkungan

- Frontend hanya menggunakan `NEXT_PUBLIC_SUPABASE_URL` dan
  `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (atau `NEXT_PUBLIC_SUPABASE_ANON_KEY`);
  perlindungan akses data ditegakkan oleh Row Level Security (RLS) pada Supabase.
- `SUPABASE_SERVICE_ROLE_KEY` hanya dipakai di `rag-service/` Python server-side,
  dan kredensial SMTP (`HEC_SMTP_*`) hanya dipakai di server route Next.js.
- Proteksi sesi rute `/dashboard/*` dijalankan di `src/proxy.ts` (via
  `src/lib/supabase/middleware.ts`) dan diverifikasi ulang di `src/app/dashboard/layout.tsx`.
