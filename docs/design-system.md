# Haliyora English Course — Design System (`design.md`)

Panduan desain UI/UX, gerak (GSAP, scroll & modern web platform), aset visual/3D, serta alur kerja agen (Copilot / Modern Web Guidance) untuk website **Haliyora English Course (HEC)** (pembelajaran bahasa Inggris *online* dan *offline*) berbasis **Next.js App Router**, **React 18**, **TypeScript**, dan CSS token di `src/app/globals.css`.

## 1. Foundations & Tokens

| Token | Nilai | Penggunaan |
| --- | --- | --- |
| Brand teal | `#1699A1` | Aksen utama, tautan, sorotan konsultasi |
| Deep indigo | `#353578` | Heading, navigasi, latar bagian gelap |
| Warm orange | `#EA580C` | CTA utama dan penekanan aksi |
| Ink | `#0F172A` | Teks utama dan latar *footer* |
| Soft surface | `#F8FAFC` | Latar bagian berseling |
| Brand mint | `#CCFBF1` | Penekanan lembut dan ikon pendukung |

- **Tipografi:** `Inter` untuk *display*/label UI dan `Source Sans 3` untuk teks bacaan (*body copy*).
- **Token & Kelas:** Simpan variabel CSS dan kelas semantik (`.button`, `.eyebrow`, `.section-container`, `.section-space`) di `src/app/globals.css` agar konsisten tanpa ketergantungan Tailwind CDN saat *runtime*. Hindari nilai *hex* acak atau *magic pixel* di luar token yang ditetapkan.

## 2. UI/UX, Responsivitas & Aksesibilitas

- **Arsitektur Komponen:** Simpan data program, FAQ, promo, dan lokasi cabang di `src/data/site-content.ts`; letakkan logika interaktif di komponen klien pada `src/app/components/` (`site-header.tsx`, `program-browser.tsx`, `promotion-panel.tsx`, `faq-section.tsx`, `contact-links.tsx`).
- **Alur & Hierarki Visual:** Pertahankan 1 CTA utama per *viewport*, progresi *heading* yang berurutan (`h1` → `h2` → `h3`), serta alur pemindaian ringkas: hero jelas, filter/pilihan program (anak/remaja, dewasa/ujian, privat/korporat), promo, FAQ, lalu CTA konsultasi WhatsApp dan info cabang.
- **Responsive & Mobile-First:** Gunakan CSS Grid dan Flexbox yang adaptif di seluruh *breakpoint* (*mobile*, *tablet*, *desktop*), cegah *horizontal overflow*, dan pastikan target sentuh (*touch target*) minimal **44×44px** pada layar *mobile*.
- **Aksesibilitas (WCAG AA):**
  - Jaga rasio kontras minimal **4.5:1** untuk teks normal dan **3:1** untuk teks besar/komponen UI.
  - Pertahankan ID bagian yang stabil, navigasi *keyboard* penuh (`Tab`, `Shift+Tab`, `Enter`, `Space`, `Escape`) dengan indikator `:focus-visible` yang jelas, dukungan komposisi IME pada input teks, serta atribut ARIA (`aria-label`, `aria-expanded`, `aria-hidden`) dan `alt` gambar yang deskriptif.

## 3. Motion, GSAP & Scroll Animation

- **Prinsip Gerak:** Gunakan **GSAP (`3.15.1`)** untuk transisi masuk yang halus, terukur, dan tidak menghalangi keterbacaan maupun interaksi pengguna. Prioritaskan properti ringan (`opacity`, `transform`) dengan durasi singkat dan *easing* yang natural.
- **Scroll Animation:** Terapkan animasi berbasis *scroll* secara hemat pada elemen seksi atau kartu utama (di `src/app/components/page-animations.tsx`) agar konten di bawah lipatan tetap cepat muncul dan tidak tertahan tersembunyi terlalu lama.
- **Lifecycle & Reduced Motion:** Selalu bungkus animasi GSAP dalam `gsap.context()` di `useEffect` agar bersih saat *unmount*, dan hormati `prefers-reduced-motion` dengan menonaktifkan/menyederhanakan gerak.

## 4. Integrasi Ikon & Elemen 3D

- **Ikon UI (`Lucide React`):** Gunakan untuk ikon antarmuka standar (navigasi, fitur, tombol, indikator) dengan ukuran dan ketebalan garis yang konsisten.
- **Elemen 3D (`Three.js 0.182.0` & `React Three Fiber 8.18.0`):** Gunakan secara selektif sebagai aksen visual atau ikon 3D ringan (seperti pola/pendekatan pada `ParticleField.tsx` dan `particle-field-loader.tsx`), bukan untuk menghias seluruh halaman.
- **Performa & Fallback:** Muat komponen 3D secara terpisah/*lazy* bila diperlukan, batasi kompleksitas geometri/partikel agar *frame rate* tetap stabil di perangkat *mobile*, dan pastikan elemen dekoratif ditandai `aria-hidden` atau memiliki *fallback* yang jelas.

## 5. GitHub Copilot, UI/UX Pro Max & Modern Web Guidance Workflow

- **Routing Skill UI/UX Pro Max:** Saat merancang, menata gaya, atau merefaktor UI di workspace ini, arahkan konteks ke skill yang sesuai (`.github/skills/<skill-name>/SKILL.md`):
  - `ui-ux-pro-max` untuk strategi UI/UX, tata letak *landing page*, dan rekomendasi gaya.
  - `ui-styling` & `design-system` untuk konsistensi token CSS, komponen klien, responsivitas, dan mikro-interaksi.
  - `brand`, `banner-design`, atau `design` untuk aset promosi, ikon SVG, dan identitas visual HEC.
- **Pencarian Referensi Desain (`ui-ux-pro-max`):** Bila membutuhkan referensi pola UX, kombinasi warna, atau panduan khusus stack `nextjs` / `react`, gunakan skrip pencarian lokal sebelum menghasilkan kode baru:
  ```bash
  python3 .github/skills/ui-ux-pro-max/scripts/search.py "<query>" --domain <domain>
  python3 .github/skills/ui-ux-pro-max/scripts/search.py "<query>" --stack nextjs
