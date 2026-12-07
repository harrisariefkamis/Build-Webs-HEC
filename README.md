# Haliyora English Course

Website profil, layanan kursus, katalog merchandise, dan autentikasi pengguna
Haliyora English Course (HEC), dibangun dengan Next.js App Router.

<p>
  <strong>Learn • Speak • Lead in English with HEC</strong>
</p>

## Fitur utama

- Beranda responsif untuk program anak, remaja, dewasa, privat, dan korporat.
- Halaman profil perusahaan, teamwork, promo, Learning Path, dan komunitas.
- Konsultasi WhatsApp dengan pesan sesuai konteks halaman.
- Katalog Produk HEC dengan filter, pagination, preview lokal, dan keranjang WhatsApp.
- Autentikasi Supabase untuk masuk, pendaftaran, reset kata sandi, dan OAuth.
- Pemberitahuan masuk melalui email untuk pengguna yang sudah terverifikasi.
- Navigasi desktop/mobile, akses keyboard, reduced motion, dan metadata SEO.

## Teknologi

| Bagian | Teknologi |
| --- | --- |
| Framework | Next.js 16.5.0 |
| UI | React 19.3.1 |
| Bahasa | TypeScript 6.0.3 |
| Styling | Tailwind CSS 3.4.17, PostCSS, dan CSS kustom |
| Animasi | GSAP 3.15.1 |
| Visual 3D | Three.js 0.182.0 dan React Three Fiber 9.8.2 |
| Ikon | Lucide React 0.468.0 |
| Backend terintegrasi | Supabase SSR 0.12.7 dan Supabase JS 2.120.0 |
| Email | Nodemailer 10.6.3 |
| Pemeriksaan | ESLint 9.39.5 dan TypeScript `tsc --noEmit` |
| CI | GitHub Actions dengan Node.js 20 |

## Struktur ringkas

```text
.
├── src/
│   ├── app/                 # Route, layout, API, dan komponen UI
│   ├── data/                # Navigasi, konten, profil, dan data produk
│   ├── lib/supabase/        # Konfigurasi, client browser, dan server
│   └── types/               # Tipe TypeScript produk dan Education Hub
├── public/
│   ├── documents/           # Dokumen perusahaan
│   ├── education-Hub/       # Logo Learning Path dan komunitas
│   ├── icon/                # Logo, ikon, dan poster visual
│   ├── images/              # Foto profil, tutor, dan tim
│   ├── produk/              # Aset katalog merchandise
│   └── tutor-image/         # Foto dan video kegiatan kelas
├── docs/                    # Panduan deployment dan desain
├── .github/workflows/       # CI lint, type-check, dan build
├── design.md                # Arsitektur fitur Produk HEC
└── README.md
```

Struktur lengkap dan penjelasan setiap area tersedia di
[`docs/project-structure.md`](./docs/project-structure.md).

## Halaman utama

| Jalur | Keterangan |
| --- | --- |
| `/` | Beranda, program, profil ringkas, promo, FAQ, dan konsultasi |
| `/tentang-kami/profil-company` | Profil dan sejarah perusahaan |
| `/tentang-kami/teamwork` | Tim pengembang dan mentor |
| `/program/class-reguler` | Informasi kelas reguler |
| `/program/class-privat` | Informasi kelas privat |
| `/promo/paket-bulanan` | Paket promo bulanan |
| `/promo/paket-tahunan` | Paket promo tahunan |
| `/produk-hec/katalog` | Katalog merchandise HEC |
| `/education-hub/learning-path` | Jalur belajar Data Plant, Excel Plant, dan Space Code |
| `/education-hub/temu-community` | Komunitas dan LSM terkait |
| `/login`, `/register`, `/forgot-password` | Alur autentikasi |
| `/syarat-dan-ketentuan`, `/kebijakan-privasi` | Dokumen legal |

## Menjalankan proyek

Prasyarat:

- Node.js 20 atau lebih baru
- npm

```bash
npm ci
npm run dev
```

Buka <http://localhost:3000>.

## Konfigurasi environment

Salin contoh environment:

```bash
Copy-Item .env.local.example .env.local
```

Atur variabel pada `.env.local`:

- `NEXT_PUBLIC_SUPABASE_URL`: URL project Supabase.
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`: publishable key Supabase baru.
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`: alternatif untuk legacy anon key.
- `HEC_SMTP_HOST`, `HEC_SMTP_PORT`, `HEC_SMTP_USER`, `HEC_SMTP_PASSWORD`,
  dan `HEC_SMTP_FROM`: kredensial server-only untuk pemberitahuan email.

Supabase bersifat opsional untuk preview katalog. Tanpa konfigurasi, aplikasi
menampilkan data preview lokal. Supabase tetap wajib untuk katalog database,
profil, dan autentikasi.

Jalankan [`docs/supabase-products.sql`](./docs/supabase-products.sql) dan
[`docs/supabase-profiles.sql`](./docs/supabase-profiles.sql) pada project
Supabase yang digunakan. Jangan menaruh service-role key atau rahasia SMTP pada
variabel `NEXT_PUBLIC_*`.

Panduan lengkap: [`docs/deployment-vercel.md`](./docs/deployment-vercel.md).

## Pemeriksaan sebelum rilis

```bash
npm run lint
npm run typecheck
npm run build
```

Workflow CI menjalankan instalasi bersih, lint, type-check, dan build pada
push, pull request, dan `workflow_dispatch`.

## Konfigurasi konten

- Konten umum, kontak, program, promo, dan testimoni:
  [`src/data/site-content.ts`](./src/data/site-content.ts)
- Profil dan tim: [`src/data/company-profile.ts`](./src/data/company-profile.ts)
- Navigasi: [`src/data/navigation.ts`](./src/data/navigation.ts)
- Preview Produk HEC: [`src/data/produk-hec.ts`](./src/data/produk-hec.ts)
- Education Hub: [`src/data/education-hub.ts`](./src/data/education-hub.ts)
- Token dan styling global: [`src/app/globals.css`](./src/app/globals.css)
- Gambar dan video: [`public/`](./public/)

Sebelum publikasi, verifikasi nomor WhatsApp, email, alamat, promo, jadwal,
harga, stok, foto, skor atau sertifikasi, serta persetujuan testimoni.

## Build produksi

```bash
npm run build
npm start
```

## Batasan fitur

API katalog mendukung pembacaan publik melalui RLS. Keranjang hanya meneruskan
rincian pesanan ke WhatsApp; aplikasi belum menyediakan checkout pembayaran,
reservasi stok, atau pencatatan pesanan. Admin dan pembayaran memerlukan
perancangan keamanan terpisah.

## Dokumentasi

- [`docs/project-structure.md`](./docs/project-structure.md) — Struktur direktori.
- [`docs/design-system.md`](./docs/design-system.md) — Fondasi visual dan pola UI.
- [`docs/deployment-vercel.md`](./docs/deployment-vercel.md) — Deploy Supabase dan Vercel.
- [`design.md`](./design.md) — Arsitektur Produk HEC.

## Lisensi

Proyek menggunakan lisensi MIT. Lihat [`LICENSE`](./LICENSE).
