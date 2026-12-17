# Haliyora English Course

Website profil, pembelajaran online, dan layanan Haliyora English Course (HEC)
dengan Dashboard Akun Belajar (Journey Lab, Skill Module Radar, Dictionary,
My Class, Poin Belajar, Autentikasi 2FA), katalog merchandise, autentikasi
Supabase, serta asisten CS & FAQ berbasis RAG.

Frontend menggunakan Next.js 16 App Router; layanan AI berjalan terpisah
sebagai microservice Python.

## Fitur utama

### Website publik & navbar

- **Landing Page & Program HEC**: Program Bahasa Inggris anak, remaja, dewasa,
  persiapan ujian (IELTS/TOEFL/TOEIC), privat, dan korporat; profil perusahaan,
  tutor, promo, testimoni, FAQ, Education Hub, dan konsultasi WhatsApp.
- **Banner Section + CTA (`src/app/components/sections/section-banner.tsx`)**: empat
  banner promosi dari `public/asset-banner/` dengan tombol CTA yang langsung
  terhubung — banner **Program** (`Daftar Sekarang` → WhatsApp), banner **Promo**
  (`Lihat Promo` → event `hec-open-promo`), banner **Tutor Online**
  (`Lihat Program` → `#program`), dan banner **Chat Haiya** (area pil
  `haiya Ai Konsultasi` → event `hec-open-chat` yang membuka floating CS Chat
  Widget).
- **Hero Video UGC + Carousel Arc (`src/app/components/sections/ugc-arc-carousel.tsx`)**:
  section `#tentang` menampilkan blok hero bergradasi biru toska dengan bingkai
  gradasi kuning hangat, badge pil, judul **Pikat Audiens dengan Video
  Memukau**, CTA toska, dan deretan kartu video vertikal UGC (tutor, speaking,
  online & tatap muka, semua usia, modul interaktif, target terarah, aktivitas
  luar ruang) dengan efek arc 3D, scroll-snap, drag, penanda slide, dan dialog
  video tutor.
- **Navbar terintegrasi (`src/app/components/layout/site-header.tsx`)**:
  - Urutan menu: **Tentang Kami**, **Program & Promo**, **Produk HEC**,
    **Education Hub**, **Cerita Alumni**, **Blog**, lalu di sisi kanan
    **Dashboard** dan CTA **Konsultasi Sekarang**.
  - **Program** dan **Promo** digabung menjadi satu dropdown
    **Program & Promo** berisi **Class Reguler**, **Class Privat**,
    **Paket Belajar**, **Paket bulanan**, dan **Paket tahunan**.
  - **Dashboard** (`.nav-dashboard-link`) digeser rata kanan memakai
    `margin-left: auto` dan bergaya tombol yang sama dengan CTA
    **Konsultasi Sekarang** (`button button-small button-primary nav-cta`,
    warna oranye primer) untuk membuka ruang belajar online.
  - **Akun pengguna** (nama user) beserta **icon keranjang** dengan badge jumlah
    item (`hec-product-cart`) di sisi kanan navbar/header. Badge ikut ter-update
    via event `hec-cart-updated`. Dropdown akun berisi **Poin Belajar / Skor
    Point**, **Autentikasi 2FA**, **Keamanan Akun**, **Ganti Password**,
    **FAQ**, dan **Sign Out**.
- **Promo Popup glassmorphism (`src/app/components/promo/promo-popup.tsx`)**:
  muncul otomatis setelah ±5 detik atau scroll 45% (sekali per pengunjung via
  `hec-promo-dismissed` / `hec-promo-claimed`), mendukung Esc, klik backdrop,
  scroll lock, focus trap, form klaim, kode voucher **HEC52** dengan tombol
  salin, serta success state. Bisa dipicu manual via event `hec-open-promo`
  (mis. tombol **Lihat cara klaim** di panel promo landing page).
- **Autentikasi terintegrasi (`/login`, `/register`, `/forgot-password`)**:
  ketiga halaman merender `SiteHeader`, menyediakan tautan **Kembali ke Proyek
  Utama**, dan terhubung langsung ke Supabase Auth
  (Email/Password, OAuth Google/Facebook/GitHub, pemulihan kata sandi, serta
  notifikasi login email). Pengguna yang sudah masuk diarahkan ke proyek utama
  (`/`) atau ke `/dashboard` sesuai konteks, dengan proteksi rute di
  `src/proxy.ts`.

### User-Account Dashboard (`/dashboard`)

Dashboard belajar dan latihan Bahasa Inggris online dipisahkan secara layout
dari website publik.

- **Sidebar vertikal kiri** dengan logo resmi
  `public/icon/logo-2-webs-HEC.png`:
  - **Homepage** — maskot `/icon-logo-H.png` dan CTA **Klik Disini**,
    **Lihat Detail**, **Lihat Program**, dan **Mulai**.
  - **Journey Lab** — tracking belajar dan *User Learning Skill Module Radar*.
  - **Dictionary** — sub-menu **Vocabulary**, **Pronunciation**, **Grammar**.
  - **My Class** — sub-menu **All Learning**, **Speaking**, **Reading**,
    **Writing**, **Listening**, **Practice**, **Quiz**.
  - **Program**, **Challenge**, dan **My Certificate**.
  - Bagian terpisah **Promo**, **Redeem Voucher**, dan **Tentang Kami**.
- **Header kanan atas**: pencarian modul, shortcut Beranda Publik, badge Poin
  Belajar, icon Keranjang (`hec-product-cart`), dan dropdown Akun (Poin Belajar
  / Skor Point, Autentikasi 2FA Supabase MFA, Keamanan Akun, Ganti Password, FAQ,
  Sign Out).
- **Journey Lab & Radar Skill otomatis**: grafik *User Learning Skill Module
  Radar* (Speaking, Reading, Writing, Listening · L1–L5) serta pencatatan Poin
  Belajar otomatis melalui trigger & RPC PostgreSQL Supabase.

### Layanan pendukung

- **Floating CS Chat & FAQ Maskot (`CsChatWidget`)**: widget mengambang di kanan
  bawah dengan gelembung sapaan dan maskot `/icon-logo-H.png`, menyediakan tab
  **Chat CS** (RAG LangGraph + Ollama + pgvector + Redis) dan **FAQ Cepat**.
- **Katalog Produk HEC**: filter, pagination, preview lokal, dan keranjang
  WhatsApp.

## Teknologi

| Area | Teknologi |
| --- | --- |
| Frontend | Next.js 16, React 19, TypeScript |
| Styling | Tailwind CSS 3, PostCSS, CSS kustom (`globals.css`, `dashboard.css`) |
| Animasi dan visual | GSAP, Three.js, React Three Fiber |
| Database, Auth & MFA | Supabase PostgreSQL, `@supabase/ssr`, Supabase Auth & TOTP MFA |
| RAG service | Python, Flask, LangGraph, LangChain Core |
| Chat dan embedding | Ollama `qwen2.5:7b`, `nomic-embed-text` |
| Knowledge store | Supabase PostgreSQL dengan ekstensi `pgvector` |
| Memori percakapan | Redis dengan fallback in-memory untuk pengembangan |

## Status implementasi

- [x] Navbar: urutan **Tentang Kami → Program & Promo → Produk HEC
  → Education Hub → Cerita Alumni → Blog**, dengan tombol **Dashboard**
  (rata kanan, gaya sama dengan **Konsultasi Sekarang**) dan CTA
  **Konsultasi Sekarang**.
- [x] Dropdown **Program & Promo** menggabungkan Class Reguler, Class Privat,
  Paket Belajar, Paket bulanan, dan Paket tahunan.
- [x] **Promo Popup** glassmorphism (delay/scroll trigger, kode HEC52, klaim
  promo, success state, aksesibel & responsif).
- [x] Halaman **Dashboard** user-account terhubung dengan proyek utama,
  form pendaftaran, lupa-password, dan Supabase Auth.
- [x] Halaman auth memiliki tautan **Kembali ke Proyek Utama**.
- [x] Akun + icon keranjang (badge jumlah item) di kanan navbar, dengan
  sub-menu Poin Belajar, 2FA, Keamanan Akun, Ganti Password, FAQ, dan Sign Out.
- [x] Floating **CS Chat Widget** & **FAQ** dengan maskot `public/icon-logo-H.png`,
  dapat dipicu dari luar lewat event `hec-open-chat`.
- [x] Empat **banner section + CTA** (`public/asset-banner/`) pada landing page:
  Program, Promo, Tutor Online, dan Chat Haiya.
- [x] **Hero Video UGC + Carousel Arc** (`ugc-arc-carousel.tsx`) di section
  `#tentang`: bingkai gradasi kuning hangat, latar toska → putih, badge pil,
  judul **Pikat Audiens dengan Video Memukau**, CTA toska, dan 7 kartu video
  vertikal dengan efek arc 3D.
- [x] Sidebar vertikal kiri berlogo `public/icon/logo-2-webs-HEC.png` lengkap
  dengan CTA dan tracking belajar.
- [x] Menu tambahan **Promo**, **Redeem Voucher**, dan **Tentang Kami**.

## Struktur proyek

```text
.
├── docs/                                # Panduan, arsitektur, & SQL Supabase
│   ├── deployment-vercel.md             # Panduan deployment & environment
│   ├── design-system.md                 # Token visual, tipografi, & pola UI
│   ├── design.md                        # Arsitektur sistem + inventaris otomatis
│   ├── project-structure.md             # Struktur direktori (auto-sync)
│   └── supabase-*.sql                   # Skema products, profiles, dashboard, & RAG
├── public/                              # Aset statis publik
│   ├── asset-banner/                    # Banner section landing
│   ├── icon/                            # Logo HEC & ikon dashboard
│   ├── icon-logo-H.png                  # Maskot Haiya
│   └── produk/, images/, tutor-image/   # Aset katalog, profil, dan kelas
├── rag-service/                         # Backend microservice Python (Flask + LangGraph)
│   ├── app/                             # db/, graph/, memory/, routes/, config.py, main.py
│   ├── scripts/                         # Seed knowledge base
│   └── tests/                           # Unit test layanan RAG
├── scripts/
│   └── sync-docs.mjs                    # Sinkronisasi otomatis docs/design.md & project-structure.md
├── src/
│   ├── app/
│   │   ├── api/                         # Route API Next.js (/api/cs-chat, /api/produk-hec, /api/auth)
│   │   ├── components/                  # Komponen per fitur: layout, navbar, sections, consultation,
│   │   │                                #   promo, products, program, legal, icons, auth, dashboard
│   │   ├── dashboard/                   # Rute terproteksi User-Account Dashboard
│   │   ├── (auth)/                      # login, register, forgot-password
│   │   └── ...                          # Rute halaman publik lainnya
│   ├── data/                            # Konten program, navigasi, produk, & modul belajar
│   ├── lib/supabase/                    # Client browser/server, config, & helper proxy
│   ├── types/                           # Tipe TypeScript bersama
│   └── proxy.ts                         # Next.js 16 Proxy penjaga autentikasi /dashboard/*
```

Rincian direktori lengkap: [`docs/project-structure.md`](./docs/project-structure.md).

## Menjalankan frontend

```powershell
npm ci
Copy-Item .env.local.example .env.local
npm run dev
```

Buka <http://localhost:3000>. `RAG_SERVICE_URL` mengarah ke layanan Python
yang berjalan, default-nya `http://127.0.0.1:5001`.

## Menyiapkan Supabase (Auth, Dashboard, Katalog & RAG)

Di Supabase SQL Editor jalankan secara berurutan:

1. [`docs/supabase-products.sql`](./docs/supabase-products.sql) untuk katalog Produk HEC.
2. [`docs/supabase-profiles.sql`](./docs/supabase-profiles.sql) untuk tabel `profiles` & rate limit notifikasi login.
3. [`docs/supabase-user-dashboard.sql`](./docs/supabase-user-dashboard.sql) untuk tabel
   `user_learning_stats`, `skill_progress`, `learning_module_progress`,
   `point_transactions`, `voucher_redemptions`, `user_certificates`, trigger otomatis
   radar & poin, serta RPC `record_learning_activity` dan `redeem_learning_voucher`.
4. [`docs/supabase-rag-knowledge.sql`](./docs/supabase-rag-knowledge.sql) untuk
   tabel knowledge `pgvector`, RLS, dan RPC `match_hec_knowledge`.

> **Catatan MFA 2FA**: Aktifkan fitur TOTP Multi-Factor Authentication di
> **Supabase Dashboard → Authentication → Multi-Factor** agar menu
> **Autentikasi 2FA** di Dashboard dapat mendaftarkan dan memverifikasi aplikasi
> Authenticator.

## Menjalankan RAG service

```powershell
Set-Location rag-service
py -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
Copy-Item .env.example .env
ollama pull qwen2.5:7b
ollama pull nomic-embed-text
python -m app.main
```

Seed knowledge base setelah Ollama dan Supabase siap:

```powershell
python rag-service/scripts/seed_and_test_retrieval.py
```

## Verifikasi

```powershell
# Root project
npm run lint
npm run typecheck
npm run build

# Di rag-service/ dengan virtual environment aktif
pytest
```

## Dokumentasi terkait

- [`docs/design.md`](./docs/design.md) & [`design.md`](./design.md) — Arsitektur sistem, auth, dashboard, katalog, dan RAG.
- [`docs/design-system.md`](./docs/design-system.md) — Token visual dan pola UI/UX.
- [`docs/project-structure.md`](./docs/project-structure.md) — Struktur direktori proyek.
- [`docs/deployment-vercel.md`](./docs/deployment-vercel.md) — Panduan deployment production.

## Lisensi

Proyek menggunakan lisensi MIT. Lihat [`LICENSE`](./LICENSE).
