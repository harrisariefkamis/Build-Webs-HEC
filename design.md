# Haliyora English Course — Arsitektur Produk, Dashboard & Integrasi

Dokumen arsitektur utama untuk platform **Haliyora English Course (HEC)** pada
Next.js 16 App Router, React 19, TypeScript, dan Supabase. Rincian lebih dalam
mengenai Auth, User-Account Dashboard, Journey Lab SQL, dan RAG juga tersedia di
[`docs/design.md`](./docs/design.md); token visual dibahas di
[`docs/design-system.md`](./docs/design-system.md).

## Ringkasan Modul Utama

### 1. Halaman Publik & Navbar (`src/app/components/layout/site-header.tsx`)

- Navigasi didefinisikan di `src/data/navigation.ts` dengan urutan menu:
  **Tentang Kami → Program & Promo → Produk HEC → Education Hub →
  Cerita Alumni → Blog**, lalu di sisi kanan **Dashboard → Konsultasi Sekarang**.
- **Program** dan **Promo** digabung menjadi satu dropdown **Program & Promo**
  berisi **Class Reguler**, **Class Privat**, **Paket Belajar**,
  **Paket bulanan**, dan **Paket tahunan**.
- **Dashboard** (`/dashboard`) berada di sisi kanan navbar (`.nav-dashboard-link`
  dengan `margin-left: auto`) dan memakai gaya tombol yang sama dengan CTA
  **Konsultasi Sekarang** (`button button-small button-primary nav-cta`).
- Sisi kanan navbar/header menampilkan **Akun** (nama user) dan **icon
  keranjang** dengan badge jumlah item yang membaca `hec-product-cart` dan
  diperbarui melalui event `hec-cart-updated`, serta tombol **Masuk** bagi
  pengguna yang belum login.
- Sub-menu akun pada navbar: **Dashboard Belajar**, **Journey Lab & Radar**,
  **Poin Belajar**, **Keamanan & 2FA**, dan **Sign Out**.
- Halaman `/login`, `/register`, dan `/forgot-password` berada di route group
  `src/app/(auth)/` dengan layout autentikasi bersih tanpa navigasi utama,
  serta tautan **Kembali ke Beranda**.

### 1a. Promo Popup (`src/app/components/promo/promo-popup.tsx`)

- Arah visual **glassmorphism teal → putih**: backdrop blur, kartu transparan,
  panel visual gradient teal dengan maskot `/icon-logo-H.png`, dan stiker diskon.
- Trigger: otomatis setelah ±5 detik **atau** scroll 45% halaman; hanya muncul
  sekali per pengunjung melalui `hec-promo-dismissed` / `hec-promo-claimed`.
- Anatomi: tombol close, badge promo, headline, 3 benefit, indikator urgensi,
  form klaim (nama + email/WhatsApp), kode voucher **HEC52** + tombol salin,
  secondary link ke `/program/class-reguler`, dan success state dengan CTA ke
  `/register` / WhatsApp.
- Aksesibilitas: `role="dialog"` + `aria-modal`, focus trap, Esc, klik backdrop,
  body scroll lock, `aria-live` untuk status salin, dan `prefers-reduced-motion`.
- Dipasang di landing page dan dapat dipicu manual lewat event `hec-open-promo`
  (tombol **Lihat cara klaim** pada `PromotionPanel`).

### 1b. Banner Section & CTA (`src/app/components/sections/section-banner.tsx`)

- Komponen `SectionBanner` merender gambar promosi dari `public/asset-banner/`
  sebagai `<article>` dengan rasio aspek tetap (`aspect-ratio`) serta CTA
  overlay berupa pil (`<a>` untuk navigasi, `<button>` untuk aksi) yang
  diposisikan dalam persentase mengikuti area kosong pada desain banner.
- Empat varian dan penempatannya pada landing page (`src/app/page.tsx` &
  `promotion-panel.tsx`):

  | Varian | Aset | Section | CTA |
  | --- | --- | --- | --- |
  | `program` | `banner-section-layout-program.png` (1200×400, impor statis) | `#program`, di atas `ProgramBrowser` | **Daftar Sekarang** → WhatsApp pendaftaran |
  | `promo` | `banner-section-layout-promo.png` | `#promo` (`PromotionPanel`) | **Lihat Promo** → event `hec-open-promo` (Promo Popup) |
  | `tutor` | `banner-section-layout-tutor-online.png` | `#tentang`, di atas blok hero UGC (carousel arc) | **Lihat Program** → `#program` |
  | `chat` | `banner-section-layout-chat-haiya.png` (750×120, impor statis) | `#konsultasi`, di atas form konsultasi | area pil transparan di kanan → event `hec-open-chat` |

- `CsChatWidget` mendengarkan event `hec-open-chat` sehingga banner Chat Haiya
  membuka panel **Chat CS** yang sama dengan tombol maskot.
- Gambar berada di bawah fold, dimuat lazy oleh `next/image` tanpa
  `fetchpriority`; teks promo yang sudah menyatu dengan gambar disampaikan
  lewat `alt` yang informatif.

### 1c. Cerita Alumni 3D Curved Gallery (`src/app/components/sections/alumni-gallery.tsx`)

- Section `#testimoni` tanpa latar belakang maupun bingkai berwarna; hanya
  tipografi dan kartu di atas latar halaman.
- Judul utama tebal **Cerita alumni program intensif Pare.**, tombol CTA
  **Lihat Detail** berwarna biru toska, dan kartu gambar pendek
  (`aspect-ratio: 3 / 4`) yang disusun sebagai **Card Fan 3D curved gallery**
  (pivot di bawah kartu, `perspective: 1400px`, `rotateZ`/`rotateY`/
  `translateX`/`translateY`/`scale`/`opacity` dari `index - position`, transisi
  520ms); posisi awal di kartu tengah.
- Tiap kartu memiliki tombol lingkaran mengambang untuk membuka dialog detail
  (kutipan lengkap, rating, avatar inisial, CTA **Konsultasi Sekarang**);
  dilengkapi panah melingkar prev/next (nonaktif di ujung), penanda slide,
  tombol **Geser untuk jelajah**, drag horizontal mouse/sentuh lalu snap,
  keyboard arrow/Home/End, `aria-live`, serta dukungan `prefers-reduced-motion`.
- Data `testimonials` di `src/data/site-content.ts` kini menyertakan `image` dan
  `imageAlt` dari `public/tutor-image/`.

### 2. Autentikasi & Proteksi Rute

- Frontend memakai `@supabase/ssr` (`src/lib/supabase/client.ts`,
  `server.ts`). Login mendukung Email/Password dan masuk pihak ketiga
  Google serta SSO; pendaftaran mengirim email konfirmasi; lupa-password
  memakai tautan pemulihan ke `/login`.
- `src/proxy.ts` + `src/lib/supabase/middleware.ts` menjaga rute `/dashboard/*`
  dengan `supabase.auth.getClaims()`. Pengguna tanpa sesi diarahkan ke
  `/login?next=<pathname>`.
- `src/app/dashboard/layout.tsx` memverifikasi ulang sesi di server sebelum
  merender shell Dashboard.
- Setelah login/registrasi/OAuth, pengguna diarahkan ke proyek utama (`/`) atau
  ke tujuan `next` yang aman (mis. `/dashboard`).

### 3. User-Account Dashboard (`/dashboard/*`)

Dashboard dipisahkan dari layout publik dan dibangun atas tiga pilar:

- **`DashboardSidebar`** (`src/app/components/dashboard/dashboard-sidebar.tsx`):
  - Logo resmi HEC: `public/icon/logo-2-webs-HEC.png`.
  - **Menu Utama**: Homepage (maskot `/icon-logo-H.png` + CTA **Klik Disini**,
    **Lihat Detail**, **Lihat Program**, **Mulai**), Journey Lab, Dictionary
    (Vocabulary, Pronunciation, Grammar), My Class (All Learning, Speaking,
    Reading, Writing, Listening, Practice, Quiz), Program, Challenge,
    My Certificate.
  - **Lainnya**: Promo, Redeem Voucher, Tentang Kami.
  - Data menu: `src/data/dashboard-navigation.ts`.
  - Adaptif menjadi drawer slide-in pada layar sempit.
- **`DashboardHeader`** (`src/app/components/dashboard/dashboard-header.tsx`):
  - Pencarian modul ke `/dashboard/my-class?q=...`, shortcut Beranda Publik,
    pil Poin Belajar, icon **Keranjang** (`hec-product-cart`), dan dropdown
    **Akun** berisi: Poin Belajar / Skor Point, Autentikasi 2FA (Supabase MFA
    TOTP), Keamanan Akun (status AAL, identitas, global sign-out), Ganti
    Password (`supabase.auth.updateUser`), FAQ, dan Sign Out.
- **`DashboardProvider` & `SkillModuleRadar`**:
  - State Poin Belajar, Radar Skill 4 sumbu (Speaking, Reading, Writing,
    Listening · L1–L5), riwayat modul, sertifikat, dan transaksi poin.
  - RPC Supabase `ensure_user_dashboard_initialized`,
    `record_learning_activity`, dan `redeem_learning_voucher`, dengan fallback
    penyimpanan lokal per pengguna bila skema SQL belum dijalankan.

### 4. Floating CS Chat & FAQ Maskot (`src/app/components/consultation/cs-chat-widget.tsx`)

- Tombol pemicu mengambang di **kanan bawah** memakai maskot
  `public/icon-logo-H.png` beserta gelembung sapaan yang dapat ditutup.
- Dua tab: **Chat CS** (`POST /api/cs-chat` → layanan RAG Python: Flask +
  LangGraph + Ollama `qwen2.5:7b` + `nomic-embed-text` + Supabase `pgvector`
  `hec_knowledge_chunks` + Redis) dan **FAQ Cepat**
  (`quickFaqItems` di `src/data/dashboard-navigation.ts`).
- Bila jawaban belum tercakup, widget menyediakan eskalasi ke WhatsApp Admin HEC.

### 5. Katalog Produk HEC (`/produk-hec/katalog`)

- Membaca `docs/supabase-products.sql` (`product_categories` & `products`
  dengan RLS baca-saja untuk item terpublikasi) melalui `GET /api/produk-hec`.
- Mendukung filter URL, pratinjau lokal, pemilihan varian warna/ukuran, dan
  keranjang `localStorage` (`hec-product-cart`) yang terhubung ke pesanan
  WhatsApp serta badge keranjang di Header Dashboard.

## Keamanan dan Konfigurasi Lingkungan

- Frontend hanya menggunakan `NEXT_PUBLIC_SUPABASE_URL` dan
  `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (atau `NEXT_PUBLIC_SUPABASE_ANON_KEY`);
  perlindungan akses data ditegakkan oleh Row Level Security (RLS) pada Supabase.
- `SUPABASE_SERVICE_ROLE_KEY` hanya dipakai di `rag-service/` Python server-side,
  dan kredensial SMTP (`HEC_SMTP_*`) hanya dipakai di server route Next.js.
- Proteksi sesi rute `/dashboard/*` dijalankan di `src/proxy.ts` (via
  `src/lib/supabase/middleware.ts`) dan diverifikasi ulang di
  `src/app/dashboard/layout.tsx`.
- Halaman autentikasi berada di route group `src/app/(auth)/` dengan layout
  khusus tanpa navigasi utama. Pengguna dengan sesi aktif yang membuka
  `/login`, `/register`, atau `/forgot-password` diarahkan kembali ke proyek
  utama atau ke tujuan `next` yang aman.

## Peta Rute Dashboard

```text
/dashboard                         Homepage (maskot + CTA + radar ringkas)
/dashboard/journey-lab             Radar Skill & riwayat belajar
/dashboard/dictionary              Overview kamus
/dashboard/dictionary/vocabulary
/dashboard/dictionary/pronunciation
/dashboard/dictionary/grammar
/dashboard/my-class                All Learning
/dashboard/my-class/{speaking,reading,writing,listening,practice,quiz}
/dashboard/program                 Program belajar
/dashboard/challenge               Tantangan harian
/dashboard/certificate             Sertifikat
/dashboard/promo                   Promo member
/dashboard/redeem-voucher          Klaim voucher
/dashboard/about                   Tentang Kami (area member)
/dashboard/account/points          Poin Belajar / Skor Point
/dashboard/account/2fa             Autentikasi 2FA (MFA TOTP)
/dashboard/account/security        Keamanan akun
/dashboard/account/change-password Ganti password
/dashboard/account/faq             FAQ
```
