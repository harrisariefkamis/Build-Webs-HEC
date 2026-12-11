# Arsitektur Sistem Haliyora English Course (HEC)

Dokumen ini menjelaskan arsitektur aplikasi **Haliyora English Course (HEC)** yang
terdiri atas Website Publik, Autentikasi Supabase terintegrasi Navbar, User-Account
Dashboard pembelajaran Bahasa Inggris online, Katalog Produk HEC, dan Asisten CS &
FAQ berbasis RAG.

---

## 1. Alur Navigasi & Autentikasi (`SiteHeader`, Auth & `src/proxy.ts`)

- **Navbar Utama (`src/app/components/site-header.tsx` & `src/data/navigation.ts`)**:
  - Menu **Paket Belajar** digabungkan ke dalam dropdown **Promo** bersama **Paket bulanan** dan **Paket tahunan**.
  - Menu **Dashboard** (`/dashboard`) dan tautan status akun (`Masuk` atau nama pengguna aktif) tersedia langsung pada navbar utama.
  - Halaman `/login`, `/register`, dan `/forgot-password` merender `SiteHeader` melalui `AuthPage` di `src/app/components/auth/auth-ui.tsx`.
- **Proteksi Rute Next.js 16 (`src/proxy.ts` & `src/lib/supabase/middleware.ts`)**:
  - Rute `/dashboard` dan `/dashboard/*` diverifikasi menggunakan `supabase.auth.getClaims()`. Pengguna yang belum memiliki sesi diarahkan ke `/login?next=<pathname>`.
  - `src/app/dashboard/layout.tsx` melakukan verifikasi ulang sesi di server menggunakan `@supabase/ssr` `createServerClient` sebelum merender shell Dashboard.
  - Setelah login, pendaftaran dengan sesi aktif, OAuth, atau pemulihan kata sandi, pengguna diarahkan ke beranda proyek utama (`/`) secara default (atau ke tujuan `next` yang aman seperti `/dashboard` bila sebelumnya mengakses rute terproteksi). Dari navbar utama (`SiteHeader`), pengguna yang sudah masuk memiliki dropdown akun untuk langsung membuka **Dashboard Belajar**, **Journey Lab**, **Poin Belajar**, **Keamanan & 2FA**, atau **Sign Out**.

---

## 2. Arsitektur User-Account Dashboard (`/dashboard/*`)

Dashboard dipisahkan secara layout dari halaman publik (`src/app/dashboard/layout.tsx`)
dan dibangun di atas tiga pilar komponen:

1. **`DashboardSidebar` (`src/app/components/dashboard/dashboard-sidebar.tsx`)**:
   - Header sidebar memakai logo resmi `/icon/logo-2-webs-HEC.png`.
   - Menu Utama: `Homepage` (`/dashboard`), `Journey Lab` (`/dashboard/journey-lab`),
     `Dictionary` (`Vocabulary`, `Pronunciation`, `Grammar`), `My Class`
     (`All Learning`, `Speaking`, `Reading`, `Writing`, `Listening`, `Practice`,
     `Quiz`), `Program`, `Challenge`, dan `My Certificate`.
   - Dipisahkan garis pembatas untuk menu sekunder: `Promo`, `Redeem Voucher`,
     dan `Tentang Kami`.
   - Adaptif menjadi drawer slide-in pada layar `< 1040px`.
2. **`DashboardHeader` (`src/app/components/dashboard/dashboard-header.tsx`)**:
   - Pencarian cepat modul ke `/dashboard/my-class?q=...`, tautan Beranda Publik,
     pil Poin Belajar, ikon **Keranjang** (`hec-product-cart` dari `localStorage`),
     serta dropdown **Akun** berisi:
     - `Poin Belajar / Skor Point` (`/dashboard/account/points`)
     - `Autentikasi 2FA` (`/dashboard/account/2fa` — terhubung Supabase MFA TOTP)
     - `Keamanan Akun` (`/dashboard/account/security` — status AAL, identitas, global sign-out)
     - `Change Password` (`/dashboard/account/change-password` — `supabase.auth.updateUser`)
     - `FAQ` (`/dashboard/account/faq`)
     - `Sign Out` (`supabase.auth.signOut()`)
3. **`DashboardProvider` & `SkillModuleRadar`**:
   - Mengelola state Poin Belajar, Radar Skill 4 sumbu (**Speaking**, **Reading**,
     **Writing**, **Listening** pada skala L1–L5), riwayat modul, sertifikat, dan
     transaksi poin.
   - Menggunakan RPC Supabase `ensure_user_dashboard_initialized`,
     `record_learning_activity`, dan `redeem_learning_voucher` dengan fallback
     penyimpanan lokal per pengguna apabila skema SQL belum dijalankan.

---

## 3. Skema Database Dashboard (`docs/supabase-user-dashboard.sql`)

- `public.user_learning_stats` — menyimpan `total_points`, `current_streak`, dan `membership_level`.
- `public.skill_progress` — menyimpan `score` (0–100) dan `level_stage` (L1–L5) untuk `speaking`, `reading`, `writing`, `listening`.
- `public.learning_module_progress` — mencatat status dan persentase penyelesaian modul; trigger `trg_recalculate_skill_progress` menghitung ulang Radar Skill serta menerbitkan sertifikat di `public.user_certificates` secara otomatis.
- `public.point_transactions` — mencatat histori poin; trigger `trg_sync_user_points` memperbarui `total_points` secara otomatis.
- `public.voucher_redemptions` — mencegah klaim ganda kode voucher (`HEC52`, `HECWELCOME`, `HECPARE2026`).
- Semua tabel dilindungi **Row Level Security (RLS)** dengan hak `SELECT` bagi pemilik `auth.uid()` dan mutasi terkontrol melalui fungsi `SECURITY DEFINER`.

---

## 4. Floating CS Chat & FAQ Maskot (`src/app/components/cs-chat-widget.tsx`)

- Menampilkan tombol pemicu mengambang di kanan bawah dengan maskot `/icon-logo-H.png`
  dan gelembung sapaan interaktif (*dismissible*) untuk akses cepat ke **Chat CS**
  atau **FAQ Cepat**.
- Panel terhubung ke `POST /api/cs-chat` yang meneruskan pertanyaan ke layanan
  Python RAG (Flask + LangGraph + Ollama `qwen2.5:7b` + `nomic-embed-text` +
  Supabase `pgvector` `hec_knowledge_chunks` + Redis).
- Jika pertanyaan tidak tercakup di knowledge base atau layanan sedang tidak
  aktif, widget menyediakan tautan eskalasi langsung ke WhatsApp Admin HEC.

---

## 5. Katalog Produk HEC (`/produk-hec/katalog`)

- Menggunakan `docs/supabase-products.sql` (`product_categories` & `products`
  dengan RLS publik baca-saja untuk item terpublikasi).
- Mendukung filter URL (`GET /produk-hec/katalog` & `GET /api/produk-hec`),
  pratinjau lokal, pemilihan varian warna/ukuran, dan keranjang `localStorage`
  (`hec-product-cart`) yang terhubung ke pesan pemesanan WhatsApp serta sinkron
  dengan badge keranjang pada Header Dashboard.
