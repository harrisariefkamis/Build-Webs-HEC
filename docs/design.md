# Arsitektur Sistem Haliyora English Course (HEC)

Dokumen ini menjelaskan arsitektur aplikasi **Haliyora English Course (HEC)** yang
terdiri atas Website Publik, Autentikasi Supabase terintegrasi Navbar, User-Account
Dashboard pembelajaran Bahasa Inggris online, Katalog Produk HEC, dan Asisten CS &
FAQ berbasis RAG.

---

## 1. Alur Navigasi & Autentikasi (`SiteHeader`, Auth & `src/proxy.ts`)

- **Navbar Utama (`src/app/components/site-header.tsx` & `src/data/navigation.ts`)**:
  - Urutan menu: **Tentang Kami**, **Program & Promo**, **Produk HEC**, **Education Hub**, **Cerita Alumni**, **Blog**, lalu di kanan tombol **Dashboard** dan CTA **Konsultasi Sekarang**.
  - **Program** dan **Promo** digabung menjadi satu dropdown **Program & Promo** berisi **Class Reguler**, **Class Privat**, **Paket Belajar**, **Paket bulanan**, dan **Paket tahunan**.
  - Tombol **Dashboard** (`/dashboard`) digeser rata kanan (`margin-left: auto`) dan bergaya sama dengan CTA **Konsultasi Sekarang** (`button button-small button-primary nav-cta`); tautan status akun (`Masuk` atau nama pengguna aktif) tersedia langsung pada navbar utama.
  - Ikon **keranjang** menampilkan badge jumlah item dari `hec-product-cart` dan diperbarui via event `hec-cart-updated`.
  - Halaman `/login`, `/register`, dan `/forgot-password` merender `SiteHeader` melalui `AuthPage` di `src/app/components/auth/auth-ui.tsx`, serta menyediakan tautan **Kembali ke Proyek Utama**.
- **Promo Popup (`src/app/components/promo-popup.tsx`)**:
  - Gaya glassmorphism teal → putih dengan maskot `/icon-logo-H.png`; dipasang di landing page.
  - Trigger otomatis ±5 detik atau scroll 45%, sekali per pengunjung (`hec-promo-dismissed` / `hec-promo-claimed`), atau manual via event `hec-open-promo`.
  - Form klaim + kode voucher **HEC52** (copy), success state, Esc/klik backdrop/scroll lock/focus trap, dan responsif.
- **Proteksi Rute Next.js 16 (`src/proxy.ts` & `src/lib/supabase/middleware.ts`)**:
  - Rute `/dashboard` dan `/dashboard/*` diverifikasi menggunakan `supabase.auth.getClaims()`. Pengguna yang belum memiliki sesi diarahkan ke `/login?next=<pathname>`.
  - `src/app/dashboard/layout.tsx` melakukan verifikasi ulang sesi di server menggunakan `@supabase/ssr` `createServerClient` sebelum merender shell Dashboard.
  - Setelah login, pendaftaran dengan sesi aktif, OAuth, atau pemulihan kata sandi, pengguna diarahkan ke beranda proyek utama (`/`) secara default (atau ke tujuan `next` yang aman seperti `/dashboard` bila sebelumnya mengakses rute terproteksi). Dari navbar utama (`SiteHeader`), pengguna yang sudah masuk memiliki dropdown akun untuk langsung membuka **Dashboard Belajar**, **Journey Lab**, **Poin Belajar**, **Keamanan & 2FA**, atau **Sign Out**.
  - **Integrasi lintas halaman**: `/register` (form pendaftaran) memakai `emailRedirectTo` ke `/login`; `/forgot-password` memakai `redirectTo` ke `/login`; keduanya berbagi `SiteHeader` dan sesi Supabase yang sama, sehingga pengguna dapat langsung masuk ke `/dashboard` setelah autentikasi berhasil.

---

## 2. Arsitektur User-Account Dashboard (`/dashboard/*`)

Dashboard dipisahkan secara layout dari halaman publik (`src/app/dashboard/layout.tsx`)
dan dibangun di atas tiga pilar komponen:

1. **`DashboardSidebar` (`src/app/components/dashboard/dashboard-sidebar.tsx`)**:
   - Header sidebar memakai logo resmi `/icon/logo-2-webs-HEC.png`.
   - Menu Utama: `Homepage` (`/dashboard`) dengan maskot `/icon-logo-H.png` dan
     CTA **Klik Disini**, **Lihat Detail**, **Lihat Program**, serta **Mulai**;
     `Journey Lab` (`/dashboard/journey-lab`), `Dictionary` (`Vocabulary`,
     `Pronunciation`, `Grammar`), `My Class` (`All Learning`, `Speaking`,
     `Reading`, `Writing`, `Listening`, `Practice`, `Quiz`), `Program`,
     `Challenge`, dan `My Certificate`.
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

---

## 6. Peta Rute Dashboard & Integrasi

```text
/dashboard                         Homepage (maskot + CTA + radar ringkas)
/dashboard/journey-lab             Radar Skill & riwayat belajar
/dashboard/dictionary              Overview kamus
/dashboard/dictionary/vocabulary
/dashboard/dictionary/pronunciation
/dashboard/dictionary/grammar
/dashboard/my-class                All Learning
/dashboard/my-class/{speaking,reading,writing,listening,practice,quiz}
/dashboard/program
/dashboard/challenge
/dashboard/certificate
/dashboard/promo
/dashboard/redeem-voucher
/dashboard/about
/dashboard/account/points
/dashboard/account/2fa
/dashboard/account/security
/dashboard/account/change-password
/dashboard/account/faq
```

- Semua rute di atas berada di bawah `src/app/dashboard/` dan dilindungi oleh
  `src/proxy.ts` serta verifikasi server di `src/app/dashboard/layout.tsx`.
- Data menu sidebar, dropdown akun, dan FAQ cepat bersumber tunggal dari
  `src/data/dashboard-navigation.ts` agar navigasi konsisten.

---

## 7. Banner Section Landing Page (`src/app/components/section-banner.tsx`)

- Empat banner promosi tinggal di `public/asset-banner/` dan dirender lewat
  komponen `SectionBanner` (`<article>` + gambar `next/image` `fill` + CTA
  overlay pil).

| Varian | Aset | Penempatan | Aksi CTA |
| --- | --- | --- | --- |
| `program` | `banner-section-layout-program.png` (1200×400, 3:1) | `#program`, sebelum `ProgramBrowser` | `Daftar Sekarang` → WhatsApp pendaftaran |
| `promo` | `banner-section-layout-promo.png` (1200×300, 4:1) | `#promo` di dalam `PromotionPanel` | `Lihat Promo` → event `hec-open-promo` |
| `tutor` | `banner-section-layout-tutor-online.png` (1200×300, 4:1) | `#tentang`, sebelum hero UGC carousel arc | `Lihat Program` → `#program` |
| `chat` | `banner-section-layout-chat-haiya.png` (750×120, 25:4) | `#konsultasi`, sebelum `consultation-layout` | Area klik pil transparan di kanan → event `hec-open-chat` |

- Aset `program` dan `chat` diimpor statis (`import ... from '../../public/asset-banner/...png'`)
  sehingga URL aset ber-hash `/_next/static/media/...` otomatis berubah saat
  gambar diganti — tidak perlu query versi manual dan cache lama tidak dipakai.
  Konsekuensinya `SectionBanner` menerima `src: string | StaticImageData`.

- Event `hec-open-chat` didengarkan oleh `CsChatWidget`
  (`src/app/components/cs-chat-widget.tsx`) sehingga banner Chat Haiya membuka
  panel **Chat CS** yang sama dengan tombol maskot; event `hec-open-promo`
  dibuka oleh `PromoPopup`.
- Rasio gambar dipertahankan lewat `aspect-ratio`, CTA diposisikan dalam
  persentase terhadap lebar banner agar tetap selaras pada layar kecil, dan
  seluruh gambar dimuat lazy karena berada di bawah fold.
- Detail token dan pola aksesibilitasnya terdapat di
  [`design-system.md`](./design-system.md#pola-banner-section).

## 8. Cerita Alumni — 3D Curved Gallery (`/testimoni`, `src/app/components/alumni-gallery.tsx`)

- Section `#testimoni` di landing page **tanpa latar belakang khusus dan tanpa
  bingkai berwarna** — hanya tipografi dan kartu di atas latar halaman.
- Isi section dirender oleh komponen client `AlumniGallery` (`alumni-gallery.tsx`)
  yang menerima data `testimonials` dari `src/data/site-content.ts` (kini
  dilengkapi `image` dan `imageAlt` dari `public/tutor-image/`).
- Header: badge pil **Cerita Alumni**, judul utama tebal
  **Cerita alumni program intensif Pare.** (font-weight 800, aksen gradasi
  toska), dan tombol CTA **Lihat Detail** berwarna biru toska yang membuka
  dialog detail untuk kartu aktif.
- Galeri memakai pola **3D Curved Gallery · Card Fan**: semua kartu gambar
  pendek (`aspect-ratio: 3 / 4`, sudut membulat) diposisikan absolut di tengah
  stage (`perspective: 1400px`) dan dikipas dari titik pivot di bawah kartu
  (`transform-origin: 50% 118%`). Posisi aktif berupa angka kontinu; tiap kartu
  ditransformasi dari `offset = index - position` menjadi `rotateZ` (kipas),
  `rotateY` (lengkung 3D), `translateX` (`--fan-spread`), `translateY`
  (`--fan-drop`), `scale`, `opacity`, dan `z-index`, dengan transisi CSS 520ms
  `cubic-bezier(0.22, 0.9, 0.24, 1)`. Kartu yang jauh (> 1.5 langkah)
  disembunyikan dari urutan fokus/`aria-hidden`. Posisi awal berada di kartu
  tengah agar kipas simetris.
- Interaksi: drag horizontal (pointer events untuk mouse & sentuh,
  `touch-action: pan-y`, pointer capture setelah gerakan ≥ 6px) menggeser
  kipas secara kontinu lalu snap ke kartu terdekat; tombol panah melingkar
  prev/next (nonaktif di ujung), penanda slide dengan `aria-current`, tombol pil
  lingkaran **Geser untuk jelajah** (kembali ke kartu pertama setelah kartu
  terakhir), serta keyboard `ArrowLeft`/`ArrowRight`/`Home`/`End` pada stage.
  Klik yang terjadi tepat setelah drag diabaikan lewat `onClickCapture`.
- Setiap kartu memiliki tombol lingkaran mengambang (`.alumni-float-play`,
  gradasi toska, animasi float lembut) untuk membuka detail cerita.
- Dialog detail (`<dialog class="alumni-dialog">`, `showModal()`) menampilkan
  gambar, rating bintang, nama, detail program, kutipan lengkap, avatar inisial,
  dan CTA **Konsultasi Sekarang** (`#konsultasi`); ditutup lewat tombol silang,
  `Esc`, atau klik backdrop; `::backdrop` diberi blur gelap toska.
- Aksesibilitas & gerak: `role="region"` + `aria-roledescription="carousel"`,
  `role="status" aria-live="polite"` untuk kartu aktif, `:focus-visible` di
  semua kontrol, serta `prefers-reduced-motion: reduce` mematikan transisi
  kartu, animasi float, dan animasi dialog (kipas tetap tampil statis).

## 9. Notes: buat proyek build-webs-HEC

- Dibagian /src/components/src\app\components\ParticleField.tsx src\app\components\particle-field-loader.tsx tidak dijalankan atau di matikan.
  karena masih menggunakan design-UI-UX bersih dari modern-web-guidance
- Untuk menjaga agar website tidak reloud saat di tahapan production dan improvment deployment.