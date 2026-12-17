# Arsitektur Sistem Haliyora English Course (HEC)

Dokumen ini menjelaskan arsitektur aplikasi **Haliyora English Course (HEC)** yang
terdiri atas Website Publik, Autentikasi Supabase terintegrasi Navbar, User-Account
Dashboard pembelajaran Bahasa Inggris online, Katalog Produk HEC, dan Asisten CS &
FAQ berbasis RAG.

---

## 1. Alur Navigasi & Autentikasi (`SiteHeader`, Auth & `src/proxy.ts`)

- **Navbar Utama (`src/app/components/layout/site-header.tsx` & `src/data/navigation.ts`)**:
  - Urutan menu: **Tentang Kami**, **Program & Promo**, **Produk HEC**, **Education Hub**, **Cerita Alumni**, **Blog**, lalu di kanan tombol **Dashboard** dan CTA **Konsultasi Sekarang**.
  - **Program** dan **Promo** digabung menjadi satu dropdown **Program & Promo** berisi **Class Reguler**, **Class Privat**, **Paket Belajar**, **Paket bulanan**, dan **Paket tahunan**.
  - Tombol **Dashboard** (`/dashboard`) digeser rata kanan (`margin-left: auto`) dan bergaya sama dengan CTA **Konsultasi Sekarang** (`button button-small button-primary nav-cta`); tautan status akun (`Masuk` atau nama pengguna aktif) tersedia langsung pada navbar utama.
  - Ikon **keranjang** menampilkan badge jumlah item dari `hec-product-cart` dan diperbarui via event `hec-cart-updated`.
  - Halaman `/login`, `/register`, dan `/forgot-password` merender `SiteHeader` melalui `AuthPage` di `src/app/components/auth/auth-ui.tsx`, serta menyediakan tautan **Kembali ke Proyek Utama**.
- **Promo Popup (`src/app/components/promo/promo-popup.tsx`)**:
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

## 4. Floating CS Chat & FAQ Maskot (`src/app/components/consultation/cs-chat-widget.tsx`)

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

## 7. Banner Section Landing Page (`src/app/components/sections/section-banner.tsx`)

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
  (`src/app/components/consultation/cs-chat-widget.tsx`) sehingga banner Chat Haiya membuka
  panel **Chat CS** yang sama dengan tombol maskot; event `hec-open-promo`
  dibuka oleh `PromoPopup`.
- Rasio gambar dipertahankan lewat `aspect-ratio`, CTA diposisikan dalam
  persentase terhadap lebar banner agar tetap selaras pada layar kecil, dan
  seluruh gambar dimuat lazy karena berada di bawah fold.
- Detail token dan pola aksesibilitasnya terdapat di
  [`design-system.md`](./design-system.md#pola-banner-section).

## 8. Cerita Alumni — 3D Curved Gallery (`/testimoni`, `src/app/components/sections/alumni-gallery.tsx`)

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

- Komponen `ParticleField` dan `particle-field-loader` sudah **dihapus dan
  dinonaktifkan** dari landing page. Keduanya tidak lagi diimpor di
  `src/app/page.tsx` agar desain UI/UX tetap bersih sesuai panduan
  `modern-web-guidance`.
- Komponen UI dikelompokkan per fitur di `src/app/components/`
  (`layout/`, `navbar/`, `sections/`, `consultation/`, `promo/`, `products/`,
  `program/`, `legal/`, `icons/`, `auth/`, `dashboard/`).
- Untuk menjaga agar website tidak reload saat tahap production dan
  improvement deployment, hindari menambah script pihak ketiga yang berat di
  landing page.

---

## 10. Inventaris Terkini (Otomatis)

> Bagian ini dihasilkan otomatis oleh `npm run docs:sync`
> (`scripts/sync-docs.mjs`) dan dijalankan ulang lewat hook `predev` serta
> `prebuild`.

<!-- AUTO:DESIGN:START -->
> Bagian ini dihasilkan otomatis oleh `npm run docs:sync` (atau `predev`/`prebuild`).
> Terakhir disinkronkan: 2026-12-17T13:08:57.046Z.

### Struktur Komponen (`src/app/components/`)

| Folder | File |
| --- | --- |
| `auth/` | `auth-forgot-password-form.tsx`, `auth-register-form.tsx`, `auth-ui.tsx`, `auth-webs-hec-authentication.module.css`, `auth-webs-hec-authentication.tsx` |
| `consultation/` | `consultation-assistant.module.css`, `consultation-assistant.tsx`, `consultation-form.tsx`, `cs-chat-widget.tsx` |
| `dashboard/` | `dashboard-header.tsx`, `dashboard-provider.tsx`, `dashboard-shell.tsx`, `dashboard-sidebar.tsx`, `dashboard.css`, `skill-module-radar.tsx`, `skill-practice-lab.tsx` |
| `icons/` | `icon-3d-gallery.tsx`, `icon-3d.tsx` |
| `layout/` | `contact-links.tsx`, `page-animations.tsx`, `site-footer.tsx`, `site-header.tsx` |
| `legal/` | `legal-document.module.css`, `legal-document.tsx` |
| `navbar/` | `EducationHubDropdown.tsx`, `HubItemCard.tsx`, `index.ts` |
| `products/` | `product-catalog-grid.tsx` |
| `program/` | `program-subpage.tsx`, `promo-package-page.tsx` |
| `promo/` | `promo-popup.module.css`, `promo-popup.tsx` |
| `sections/` | `alumni-gallery.tsx`, `blog-section.tsx`, `faq-section.tsx`, `profile-company.tsx`, `program-browser.tsx`, `promotion-panel.tsx`, `section-banner.tsx`, `skill-icon-gallery.tsx`, `ugc-arc-carousel.tsx` |

### Daftar Rute & API (`src/app/`)

| Rute | Tipe | File |
| --- | --- | --- |
| `/` | Page | `src/app/page.tsx` |
| `/api/auth/login-notification (API)` | API | `src/app/api/auth/login-notification/route.ts` |
| `/api/cs-chat (API)` | API | `src/app/api/cs-chat/route.ts` |
| `/api/produk-hec (API)` | API | `src/app/api/produk-hec/route.ts` |
| `/auth/callback (API)` | API | `src/app/auth/callback/route.ts` |
| `/blog` | Page | `src/app/blog/page.tsx` |
| `/dashboard` | Page | `src/app/dashboard/page.tsx` |
| `/dashboard/about` | Page | `src/app/dashboard/about/page.tsx` |
| `/dashboard/account/2fa` | Page | `src/app/dashboard/account/2fa/page.tsx` |
| `/dashboard/account/change-password` | Page | `src/app/dashboard/account/change-password/page.tsx` |
| `/dashboard/account/faq` | Page | `src/app/dashboard/account/faq/page.tsx` |
| `/dashboard/account/points` | Page | `src/app/dashboard/account/points/page.tsx` |
| `/dashboard/account/security` | Page | `src/app/dashboard/account/security/page.tsx` |
| `/dashboard/certificate` | Page | `src/app/dashboard/certificate/page.tsx` |
| `/dashboard/challenge` | Page | `src/app/dashboard/challenge/page.tsx` |
| `/dashboard/dictionary` | Page | `src/app/dashboard/dictionary/page.tsx` |
| `/dashboard/dictionary/grammar` | Page | `src/app/dashboard/dictionary/grammar/page.tsx` |
| `/dashboard/dictionary/pronunciation` | Page | `src/app/dashboard/dictionary/pronunciation/page.tsx` |
| `/dashboard/dictionary/vocabulary` | Page | `src/app/dashboard/dictionary/vocabulary/page.tsx` |
| `/dashboard/journey-lab` | Page | `src/app/dashboard/journey-lab/page.tsx` |
| `/dashboard/my-class` | Page | `src/app/dashboard/my-class/page.tsx` |
| `/dashboard/my-class/listening` | Page | `src/app/dashboard/my-class/listening/page.tsx` |
| `/dashboard/my-class/practice` | Page | `src/app/dashboard/my-class/practice/page.tsx` |
| `/dashboard/my-class/quiz` | Page | `src/app/dashboard/my-class/quiz/page.tsx` |
| `/dashboard/my-class/reading` | Page | `src/app/dashboard/my-class/reading/page.tsx` |
| `/dashboard/my-class/speaking` | Page | `src/app/dashboard/my-class/speaking/page.tsx` |
| `/dashboard/my-class/writing` | Page | `src/app/dashboard/my-class/writing/page.tsx` |
| `/dashboard/program` | Page | `src/app/dashboard/program/page.tsx` |
| `/dashboard/promo` | Page | `src/app/dashboard/promo/page.tsx` |
| `/dashboard/redeem-voucher` | Page | `src/app/dashboard/redeem-voucher/page.tsx` |
| `/education-hub/learning-path` | Page | `src/app/education-hub/learning-path/page.tsx` |
| `/education-hub/temu-community` | Page | `src/app/education-hub/temu-community/page.tsx` |
| `/forgot-password` | Page | `src/app/(auth)/forgot-password/page.tsx` |
| `/kebijakan-privasi` | Page | `src/app/kebijakan-privasi/page.tsx` |
| `/login` | Page | `src/app/(auth)/login/page.tsx` |
| `/produk-hec/katalog` | Page | `src/app/produk-hec/katalog/page.tsx` |
| `/program/class-privat` | Page | `src/app/program/class-privat/page.tsx` |
| `/program/class-reguler` | Page | `src/app/program/class-reguler/page.tsx` |
| `/promo/paket-bulanan` | Page | `src/app/promo/paket-bulanan/page.tsx` |
| `/promo/paket-tahunan` | Page | `src/app/promo/paket-tahunan/page.tsx` |
| `/register` | Page | `src/app/(auth)/register/page.tsx` |
| `/syarat-dan-ketentuan` | Page | `src/app/syarat-dan-ketentuan/page.tsx` |
| `/tentang-kami/profil-company` | Page | `src/app/tentang-kami/profil-company/page.tsx` |
| `/tentang-kami/teamwork` | Page | `src/app/tentang-kami/teamwork/page.tsx` |
| `/verify-email` | Page | `src/app/verify-email/page.tsx` |

### Modul Data (`src/data/`)

- `src/data/company-profile.ts`
- `src/data/dashboard-learning.ts`
- `src/data/dashboard-navigation.ts`
- `src/data/education-hub.ts`
- `src/data/navigation.ts`
- `src/data/produk-hec.ts`
- `src/data/site-content.ts`

### Layanan RAG (`rag-service/`)

- `rag-service/.env.example`
- `rag-service/README.md`
- `rag-service/app/__init__.py`
- `rag-service/app/config.py`
- `rag-service/app/db/__init__.py`
- `rag-service/app/db/supabase_client.py`
- `rag-service/app/graph/__init__.py`
- `rag-service/app/graph/nodes.py`
- `rag-service/app/graph/state.py`
- `rag-service/app/graph/workflow.py`
- `rag-service/app/main.py`
- `rag-service/app/memory/__init__.py`
- `rag-service/app/memory/redis_memory.py`
- `rag-service/app/routes/__init__.py`
- `rag-service/app/routes/chat_route.py`
- `rag-service/requirements.txt`
- `rag-service/run.py`
- `rag-service/scripts/seed_and_test_retrieval.py`
- `rag-service/tests/test_chat.py`
<!-- AUTO:DESIGN:END -->