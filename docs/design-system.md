# Haliyora English Course — Design System

Panduan ini mendokumentasikan fondasi visual dan pola UI yang digunakan
website Haliyora English Course (HEC). Implementasi styling berada di
`src/app/globals.css`, sedangkan data program dan konten utama berada di
`src/data/site-content.ts`.

## Prinsip desain

- Tampilkan HEC sebagai layanan belajar yang ramah, jelas, dan tepercaya.
- Bantu pengunjung memahami program dan langkah konsultasi tanpa membuat halaman
  terasa padat.
- Utamakan keterbacaan, aksesibilitas, dan performa di atas dekorasi.
- Gunakan satu aksi utama yang menonjol di setiap bagian halaman.
- Pastikan harga, promo, jadwal, skor, dan testimoni diverifikasi sebelum tayang.

## Fondasi visual

### Warna

Warna utama didefinisikan sebagai custom properties pada `:root` di
`src/app/globals.css`. Gunakan token ini saat menambahkan styling.

| Peran | Token | Nilai |
| --- | --- | --- |
| Teal utama | `--color-brand` | `#1699a1` |
| Teal gelap | `--color-brand-dark` | `#0f777f` |
| Mint lembut | `--color-brand-soft` | `#ccfbf1` |
| Indigo | `--color-indigo` | `#353578` |
| Teks utama | `--color-ink` | `#0f172a` |
| Teks sekunder | `--color-ink-soft` | `#475569` |
| Teks muted | `--color-muted` | `#64748b` |
| Permukaan | `--color-surface` | `#ffffff` |
| Permukaan lembut | `--color-surface-soft` | `#f8fafc` |
| Garis | `--color-line` | `#e2e8f0` |
| Oranye | `--color-orange` | `#ea580c` |
| Kuning lembut | `--color-yellow` | `#fef9c3` |

Token pendukung yang tersedia mencakup `--shadow-card`, `--radius-card`,
`--radius-pill`, dan `--content-width`. Hindari menambahkan nilai warna atau
ukuran baru jika token yang ada sudah sesuai. Warna khusus kartu kategori boleh
digunakan untuk membedakan program, tetapi tetap jaga kontras teks.

### Tipografi

- **Inter** digunakan untuk heading, label UI, dan tombol.
- **Source Sans Pro** digunakan untuk teks isi dan kontrol antarmuka.
- **JetBrains Mono** tersedia untuk angka atau label teknis bila diperlukan.

Pertahankan hierarki heading yang teratur (`h1` lalu `h2` dan `h3`) dan gunakan
satu `h1` untuk halaman utama. Jangan menggunakan ukuran teks atau ketebalan
sebagai satu-satunya cara menyampaikan status.

## Layout dan komponen

- Gunakan `.section-container` untuk lebar dan margin konten, serta
  `.section-space` untuk jarak vertikal antarbagian.
- Gunakan CSS Grid atau Flexbox untuk layout yang adaptif dan hindari overflow
  horizontal.
- Gabungkan utility Tailwind dengan kelas semantik dan custom CSS yang sudah
  ada; jangan menambahkan ketergantungan pada Tailwind CDN saat runtime.
- Letakkan interaksi di komponen terfokus dalam `src/app/components/` dan
  pisahkan koleksi konten dari JSX ke `src/data/site-content.ts`.

Komponen halaman yang tersedia meliputi:

| Komponen | Tanggung jawab |
| --- | --- |
| `site-header.tsx` | Announcement, navigasi, dropdown, dan menu mobile |
| `program-browser.tsx` | Tab kategori dan kartu program |
| `promotion-panel.tsx` | Informasi promo |
| `consultation-form.tsx` | Pilihan topik konsultasi |
| `faq-section.tsx` | Pertanyaan umum |
| `contact-links.tsx` | Tautan kontak dan sosial |
| `Profil-Company.tsx` | Profil perusahaan |
| `tutor-video-card.tsx` | Kartu video tutor |
| `blog-section.tsx` | Bagian artikel |
| `page-animations.tsx` | Animasi halaman dengan GSAP |

Pertahankan ID bagian yang dipakai oleh tautan internal saat mengubah urutan
atau nama bagian halaman.

## Responsivitas dan aksesibilitas

- Periksa layout di ponsel, tablet, dan desktop; pastikan konten tetap terbaca
  dan tidak menyebabkan scroll horizontal.
- Sediakan target sentuh yang nyaman, idealnya minimal 44 × 44 piksel.
- Semua kontrol harus dapat digunakan dengan keyboard dan mempunyai indikator
  `:focus-visible` yang jelas.
- Gunakan label yang terlihat atau nama aksesibel untuk kontrol, serta atribut
  ARIA yang sesuai dengan pola interaksi.
- Gunakan teks alternatif bermakna pada gambar informatif; gunakan `alt=""`
  untuk gambar dekoratif.
- Ikon dekoratif sebaiknya dikecualikan dari pembacaan screen reader.
- Pertahankan kontras minimal WCAG AA sebagai sasaran: 4.5:1 untuk teks normal,
  3:1 untuk teks besar dan elemen UI.
- Jangan mengandalkan warna atau animasi sebagai satu-satunya penanda status.

## Gerak dan animasi

Animasi GSAP halaman berada di `src/app/components/page-animations.tsx`.
Implementasi menggunakan `gsap.context()`, `ScrollTrigger`, dan kondisi media.

- Batasi gerak untuk memperjelas hierarki; prioritaskan `opacity` dan
  `transform`.
- Hormati `prefers-reduced-motion` dan pertahankan konten tetap terlihat tanpa
  animasi.
- Bersihkan animasi, listener, dan efek saat komponen dilepas.
- Gunakan animasi scroll secara selektif; jangan menahan akses ke konten utama.
- Efek pointer seperti CTA magnetik hanya boleh aktif pada perangkat yang
  mendukung pointer presisi.

## Gambar, ikon, dan elemen 3D

- Gunakan `next/image` untuk gambar dan berikan `alt`, dimensi atau layout,
  serta `sizes` yang sesuai.
- Prioritaskan hanya gambar penting di area awal halaman.
- Aset lokal disimpan di `public/`; logo dan ikon berada di `public/icon/`,
  sedangkan sebagian foto editorial berada di `public/images/`.
- Gunakan Lucide React untuk ikon antarmuka yang konsisten.
- Particle dan elemen 3D pada `ParticleField.tsx`, `Icon3D.tsx`, dan
  `Icon3DGallery.tsx` bersifat dekoratif. Jaga kompleksitasnya, jangan
  menghalangi konten, dan sediakan perilaku yang tetap baik saat gerak dikurangi
  atau WebGL tidak tersedia.

## Konten dan konsultasi

- Gunakan helper `whatsappUrl(message)` dari `src/data/site-content.ts` untuk
  membuat tautan konsultasi WhatsApp.
- Pesan konsultasi harus singkat dan sesuai konteks program.
- Jaga nomor kontak dan informasi program tetap berada di sumber data bersama,
  bukan disalin ke banyak komponen.
- Verifikasi klaim hasil belajar, biaya, jadwal, promo, lokasi, dan testimoni
  sebelum dipublikasikan. Hindari klaim hasil yang tidak dapat dibuktikan.

## Pemeriksaan sebelum rilis

- Jalankan `npm run lint`, `npm run typecheck`, dan `npm run build`.
- Uji menu, dropdown, tab, FAQ, dan tautan konsultasi dengan mouse serta keyboard.
- Periksa layout mobile dan desktop, fokus keyboard, kontras, dan reduced motion.
- Pastikan gambar, kontak, harga, promo, serta konten yang ditampilkan sudah benar.
