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

## Teknologi

| Bagian | Teknologi |
| --- | --- |
| Framework | Next.js 14.2.15 |
| UI | React 18.3.1 |
| Bahasa | TypeScript 6 dan JavaScript |
| Styling | Tailwind CSS 3.4.17 dan CSS kustom |
| Animasi | GSAP 3.15.1 |
| Visual 3D | Three.js 0.182.0 dan React Three Fiber 8.18.0 |
| Ikon | Lucide React 0.468.0 |
| Pemeriksaan | ESLint 8 dan TypeScript `tsc --noEmit` |
| CI | GitHub Actions dengan Node.js 20 |

## Struktur penting

```text
src/
├── app/
│   ├── components/     # Komponen UI dan interaksi halaman
│   ├── globals.css     # Token, utilitas, dan seluruh styling halaman
│   ├── layout.tsx      # Layout dan metadata global
│   └── page.tsx        # Penyusunan halaman utama
├── data/
│   └── site-content.ts # Kontak, program, testimoni, dan topic konsultasi
└── types/
    └── css.d.ts
public/
├── icon/               # Logo dan ikon antarmuka
├── images/             # Foto profil, tim, dan materi visual
└── *-image*.jpg        # Foto kategori program
docs/
└── design-system.md    # Dokumentasi sistem desain
```

## Menjalankan proyek

Prasyarat:

- Node.js 20 atau lebih baru
- npm

Instalasi dan server development:

```bash
npm ci
npm run dev
```

Buka <http://localhost:3000>.

Pemeriksaan sebelum rilis:

```bash
npm run lint
npm run typecheck
npm run build
```

Workflow CI di `.github/workflows/ci.yml` menjalankan `npm ci`, lint,
type-check, dan build pada setiap push serta pull request.

## Konfigurasi dan konten

- Kontak WhatsApp: `src/data/site-content.ts`
- Alamat email: `src/data/site-content.ts`
- Daftar program dan kategori: `src/data/site-content.ts`
- Testimoni: `src/data/site-content.ts`
- Navigasi utama: `src/app/components/site-header.tsx`
- Detail visual dan token: `src/app/globals.css`
- Panduan desain: [`docs/design-system.md`](./docs/design-system.md)

Sebelum publikasi, verifikasi nomor WhatsApp, email, alamat cabang, detail promo,
ketersediaan kelas, target skor ujian, harga, foto, dan persetujuan testimoni.
Nilai tersebut harus diubah hanya berdasarkan informasi HEC yang tervalidasi.

## Build produksi

```bash
npm run build
npm start
```

Proyek saat ini merupakan aplikasi Next.js stateless tanpa backend, database,
autentikasi, atau layanan cloud bawaan. Integrasi CRM, database, pembayaran,
dan form server hanya dapat ditambahkan sebagai pengembangan lanjutan.

## Lisensi

Proyek ini menggunakan lisensi MIT; lihat [`LICENSE`](./LICENSE).
