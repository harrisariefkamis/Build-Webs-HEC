<<<<<<< HEAD
<div align="left">
  <a href="https://github.com/harrisariefkamis/Build-Webs-Hec">
    <img 
      src="./public/icon/poster -github.jpg" 
      alt="Haliyora English Course Cover Poster" 
      width="1000"
    />
  </a>

  <p>
    <strong>Platform Course Bahasa Inggris Berbasis Digital</strong><br />
    Learn • Speak • Lead in with English HEC
  </p>

  <p>
=======
<p>
>>>>>>> b6d5fdd83690bdfe1f2c81b4591adfcdb444734d
    <a href="https://github.com/harrisariefkamis/Build-Webs-Hec/actions/workflows/ci.yml">
      <img
        src="https://github.com/harrisariefkamis/Build-Webs-Hec/actions/workflows/ci.yml/badge.svg"
        alt="CI Status"
      />
    </a>
    <a href="./LICENSE">
      <img
        src="https://img.shields.io/badge/license-MIT-blue.svg"
        alt="MIT License"
      />
    </a>
    <img
      src="https://img.shields.io/badge/course-bahasa--inggris-1699A1.svg"
      alt="Course Bahasa Inggris"
    />
    <img
<<<<<<< HEAD
      src="https://img.shields.io/badge/Next.js-16.5.0-000000?logo=nextdotjs&logoColor=white"
      alt="Next.js"
    />
    <img
      src="https://img.shields.io/badge/TypeScript-6.0.3-3178C6?logo=typescript&logoColor=white"
      alt="TypeScript"
    />
    <img
      src="https://img.shields.io/badge/React.js-19.3.1-20232A?logo=react&logoColor=61DAFB"
=======
      src="https://img.shields.io/badge/Next.js-14.2.15-000000?logo=nextdotjs&logoColor=white"
      alt="Next.js"
    />
    <img
      src="https://img.shields.io/badge/TypeScript-6-3178C6?logo=typescript&logoColor=white"
      alt="TypeScript"
    />
    <img
      src="https://img.shields.io/badge/React.js-18.3.1-20232A?logo=react&logoColor=61DAFB"
>>>>>>> b6d5fdd83690bdfe1f2c81b4591adfcdb444734d
      alt="React.js"
    />
    <img
      src="https://img.shields.io/badge/Tailwind_CSS-3.4.17-06B6D4?logo=tailwindcss&logoColor=white"
      alt="Tailwind CSS"
    />
    <img
      src="https://img.shields.io/badge/Vercel-Deploy-000000?logo=vercel&logoColor=white"
      alt="Vercel"
    />
    <img
      src="https://img.shields.io/badge/Supabase-Catalog%20%26%20Auth-3ECF8E?logo=supabase&logoColor=white"
      alt="Supabase"
    />
  </p>
<<<<<<< HEAD
=======

<div align="left">
  <a href="https://github.com/harrisariefkamis/Build-Webs-Hec">
    <img 
      src="./public/icon/poster -github.jpg" 
      alt="Haliyora English Course Cover Poster" 
      width="1000"
    />
  </a>

  <p>
    <strong>Platform Course Bahasa Inggris Berbasis Digital</strong><br />
    • Learn • Speak • Lead in with English HEC
  </p>
>>>>>>> b6d5fdd83690bdfe1f2c81b4591adfcdb444734d
</div>

# Haliyora English Course

Website profil dan layanan kursus Haliyora English Course (HEC) untuk program
Bahasa Inggris anak, remaja, dewasa, persiapan ujian, privat, dan korporat.

## Ringkasan

- Landing page responsif berbasis Next.js App Router.
- Daftar program interaktif berdasarkan kategori dan kebutuhan pengguna.
- Informasi profil perusahaan, tutor, paket belajar, promo, testimoni, FAQ, dan kontak.
- Konsultasi WhatsApp dengan pesan otomatis yang sesuai dengan konteks program.
- Navigasi desktop/mobile, dukungan keyboard, dan preferensi reduced motion.
- Optimasi gambar melalui `next/image` serta metadata SEO dasar.
- Katalog Produk HEC dengan filter, pagination, API baca-publik, dan keranjang WhatsApp.
- UI autentikasi Supabase di `/login` untuk masuk, pendaftaran, reset kata sandi, dan OAuth.

## Teknologi-stack

| Bagian | Teknologi |
| --- | --- |
| Framework | Next.js 16.5.0 |
| UI | React 19.3.1 |
| Bahasa | TypeScript 6.0.3 dan JavaScript |
| Styling | Tailwind CSS 3.4.17, PostCSS, Autoprefixer, dan CSS kustom |
| Animasi | GSAP 3.15.1 |
| Visual 3D | Three.js 0.182.0 dan React Three Fiber 9.8.2 |
| Ikon | Lucide React 0.468.0 |
<<<<<<< HEAD
| Katalog produk | Supabase JS 2.120.0 |
| Pemeriksaan | ESLint 9 (`eslint-config-next` 16.5.0) dan TypeScript `tsc --noEmit` |
=======
| Katalog produk | Supabase JS |
| Pemeriksaan | ESLint 8 dan TypeScript `tsc --noEmit` |
>>>>>>> b6d5fdd83690bdfe1f2c81b4591adfcdb444734d
| CI | GitHub Actions dengan Node.js v24.15.0 |

## Struktur proyek

```text
src/
├── app/
│   ├── api/produk-hec/ # API katalog publik (GET)
│   ├── components/     # Komponen UI dan interaksi halaman
│   ├── login/          # Halaman autentikasi Supabase
│   ├── produk-hec/
│   │   └── katalog/    # Halaman /produk-hec/katalog
│   ├── globals.css     # Token, utilitas, dan seluruh styling halaman
│   ├── layout.tsx      # Layout dan metadata global
│   └── page.tsx        # Penyusunan halaman utama
├── data/
│   ├── navigation.ts   # Data menu dan sub-menu
│   ├── produk-hec.ts   # Pratinjau kategori produk tanpa harga fiktif
│   └── site-content.ts # Kontak, program, testimoni, dan topic konsultasi
├── lib/supabase/       # Client dan query katalog server-side
└── types/
    ├── css.d.ts
    └── produk-hec.ts
public/
├── icon/               # Logo dan ikon antarmuka
├── images/             # Foto profil, tim, dan materi visual
├── produk/             # Poster hero dan gambar pratinjau merchandise HEC
└── *-image*.jpg        # Foto kategori program
docs/
└── design-system.md    # Dokumentasi sistem desain
```

## Menjalankan proyek

Prasyarat:

- Node.js 20 atau lebih baru (direkomendasikan Node.js v24.15.0 sesuai konfigurasi CI)
- npm

Instalasi dan server development:

```bash
npm ci
npm run dev
```

Buka <http://localhost:3000>.

Supabase bersifat opsional untuk menjalankan pratinjau. Untuk memuat katalog
Supabase, salin `.env.local.example` ke `.env.local`, lalu isi URL dan
publishable key Supabase (anon key lama tetap didukung). Jalankan
[`docs/supabase-products.sql`](./docs/supabase-products.sql)
melalui Supabase SQL Editor. Harga produk disimpan sebagai bilangan rupiah di
`public.products.price`; ubah nilainya di Supabase untuk memperbarui katalog.
Seed produk memakai `ON CONFLICT DO NOTHING`, jadi menjalankannya ulang tidak
menimpa perubahan harga yang sudah dikelola di database. Panduan arsitektur:
[`design.md`](./design.md).

Halaman autentikasi `/login` juga memerlukan URL dan publishable key Supabase
(atau anon key lama). Aktifkan autentikasi email/password di Supabase Auth.
Google, Apple, dan GitHub bersifat opsional; aktifkan provider yang digunakan
dan izinkan URL callback aplikasi lokal maupun produksi pada konfigurasi
Supabase Auth. Jangan masukkan service-role key ke variabel `NEXT_PUBLIC_*`.

Pemeriksaan sebelum rilis:

```bash
npm run lint
npm run typecheck
npm run build
```

Workflow CI di `.github/workflows/ci.yml` menjalankan `npm ci`, lint,
type-check, dan build pada setiap push serta pull request, atau secara manual
melalui `workflow_dispatch`.

## Konfigurasi dan konten

- Kontak WhatsApp: `src/data/site-content.ts`
- Alamat email: `src/data/site-content.ts`
- Daftar program dan kategori: `src/data/site-content.ts`
- Testimoni: `src/data/site-content.ts`
- Navigasi utama: `src/app/components/site-header.tsx`
- Detail visual dan token: `src/app/globals.css`
- Gambar pratinjau Produk HEC: `public/produk/`
- Panduan desain: [`docs/design-system.md`](./docs/design-system.md)
- Arsitektur Produk HEC dan setup Supabase: [`design.md`](./design.md)

Sebelum publikasi, verifikasi nomor WhatsApp, email, alamat cabang, detail promo,
ketersediaan kelas, target skor ujian, harga, foto, dan persetujuan testimoni.
Nilai tersebut harus diubah hanya berdasarkan informasi HEC yang tervalidasi.

## Build produksi

```bash
npm run build
npm start
```
## Notes!
API katalog dan database Supabase mendukung pembacaan produk publik dengan RLS.
Autentikasi/admin produk, pembayaran online, reservasi stok, dan pencatatan order
belum termasuk dalam aplikasi. Keranjang meneruskan rincian pesanan ke WhatsApp;
harga serta stok harus dikonfirmasi sebelum transaksi.

## Lisensi

Proyek ini menggunakan lisensi MIT; lihat [`LICENSE`](./LICENSE).