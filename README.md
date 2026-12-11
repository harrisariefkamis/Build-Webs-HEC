# Haliyora English Course

Website profil, pembelajaran online, dan layanan Haliyora English Course (HEC)
dengan Dashboard Akun Belajar (Journey Lab, Skill Module Radar, Dictionary,
My Class, Poin Belajar, Autentikasi 2FA), katalog merchandise, autentikasi
Supabase, serta asisten CS & FAQ berbasis RAG.

Frontend menggunakan Next.js 16 App Router; layanan AI berjalan terpisah
sebagai microservice Python.

## Fitur utama

- **Landing Page & Program HEC**: Program Bahasa Inggris anak, remaja, dewasa,
  persiapan ujian (IELTS/TOEFL/TOEIC), privat, dan korporat; profil perusahaan,
  tutor, promo (`Paket Belajar` tergabung dalam submenu `Promo`), testimoni,
  FAQ, Education Hub, dan konsultasi WhatsApp.
- **Autentikasi Terintegrasi Navbar**: Halaman `/login`, `/register`, dan
  `/forgot-password` dilengkapi `SiteHeader` dan mengarahkan pengguna yang berhasil
  masuk ke proyek utama (`/`) serta terhubung langsung ke `/dashboard` melalui
  dropdown akun navbar dan proteksi rute `src/proxy.ts` (Email/Password, OAuth
  Google/Facebook/GitHub, notifikasi login email).
- **User-Account Dashboard (`/dashboard`)**:
  - **Sidebar Vertikal Kiri** dengan logo resmi `public/icon/logo-2-webs-HEC.png`:
    Homepage (maskot `/icon-logo-H.png` & CTA), Journey Lab, Dictionary
    (Vocabulary, Pronunciation, Grammar), My Class (All Learning, Speaking,
    Reading, Writing, Listening, Practice, Quiz), Program, Challenge,
    My Certificate, serta bagian terpisah Promo, Redeem Voucher, dan Tentang Kami.
  - **Header Kanan Atas**: Pencarian modul, shortcut Beranda Publik, badge Poin
    Belajar, icon Keranjang (`hec-product-cart`), dan dropdown Akun (Poin Belajar /
    Skor Point, Autentikasi 2FA Supabase MFA, Keamanan Akun, Change Password, FAQ,
    dan Sign Out).
  - **Journey Lab & Radar Skill Otomatis**: Grafik *User Learning Skill Module Radar*
    (Speaking, Reading, Writing, Listening · L1–L5) serta pencatatan Poin Belajar
    otomatis melalui trigger & RPC PostgreSQL Supabase.
- **Floating CS Chat & FAQ Maskot (`CsChatWidget`)**: Widget mengambang dengan
  gelembung sapaan dan maskot `/icon-logo-H.png` di kanan bawah, menyediakan tab
  **Chat CS** (RAG LangGraph + Ollama + pgvector + Redis) dan **FAQ Cepat**.
- **Katalog Produk HEC**: Filter, pagination, preview lokal, dan keranjang WhatsApp.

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

## Struktur proyek

```text
.
├── docs/                                # Panduan, arsitektur, & SQL Supabase
│   ├── deployment-vercel.md             # Panduan deployment & environment
│   ├── design-system.md                 # Token visual, tipografi, & pola UI
│   ├── design.md                        # Arsitektur auth, dashboard, katalog, & RAG
│   ├── project-structure.md             # Rincian struktur direktori proyek
│   ├── supabase-products.sql            # Skema & seed katalog Produk HEC
│   ├── supabase-profiles.sql            # Skema & trigger profil pengguna
│   ├── supabase-rag-knowledge.sql       # Tabel pgvector & RPC match_hec_knowledge
│   └── supabase-user-dashboard.sql      # Tracking Journey Lab, Skill Radar, Poin & Voucher
├── public/                              # Aset statis publik
│   ├── icon/logo-2-webs-HEC.png         # Logo HEC untuk sidebar dashboard
│   ├── icon-logo-H.png                  # Maskot Haiya (Dashboard & Floating CS/FAQ)
│   └── produk/, images/, tutor-image/   # Aset katalog, profil, dan kelas
├── rag-service/                         # Backend microservice Python (Flask + LangGraph)
└── src/
    ├── app/
    │   ├── api/                         # Route API Next.js (/api/cs-chat, /api/produk-hec, /api/auth)
    │   ├── components/                  # SiteHeader, CsChatWidget, Auth UI, & Dashboard shell
    │   ├── dashboard/                   # Rute terproteksi User-Account Dashboard
    │   ├── login/, register/, forgot-password/
    │   └── produk-hec/katalog/
    ├── data/                            # Konten program, navigasi, produk, & modul belajar
    ├── lib/supabase/                    # Client browser/server, config, & helper proxy
    └── proxy.ts                         # Next.js 16 Proxy penjaga autentikasi /dashboard/*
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
