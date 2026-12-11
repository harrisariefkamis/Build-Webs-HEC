# Design System Haliyora English Course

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
| Teal utama | `--color-brand` | `#20b6a8` |
| Teal gelap | `--color-brand-dark` | `#087c75` |
| Mint lembut | `--color-brand-soft` | `#ddf7f3` |
| Indigo | `--color-indigo` | `#123b43` |
| Teks utama | `--color-ink` | `#183137` |
| Teks sekunder | `--color-ink-soft` | `#405b60` |
| Teks muted | `--color-muted` | `#526a6e` |
| Permukaan | `--color-surface` | `#ffffff` |
| Permukaan lembut | `--color-surface-soft` | `#f1fbf9` |
| Garis | `--color-line` | `#dcece9` |
| Kuning aksen | `--color-orange` | `#f6d34d` |
| Kuning lembut | `--color-yellow` | `#ffdc5e` |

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
| `site-header.tsx` | Announcement, navigasi, dropdown Promo (+Paket Belajar), Dashboard, & status akun |
| `program-browser.tsx` | Tab kategori dan kartu program |
| `promotion-panel.tsx` | Informasi promo |
| `consultation-form.tsx` | Pilihan topik konsultasi |
| `faq-section.tsx` | Pertanyaan umum |
| `contact-links.tsx` | Tautan kontak dan sosial |
| `Profil-Company.tsx` | Profil perusahaan |
| `tutor-video-card.tsx` | Kartu video tutor |
| `blog-section.tsx` | Bagian artikel |
| `page-animations.tsx` | Animasi halaman dengan GSAP |
| `cs-chat-widget.tsx` | Floating maskot `/icon-logo-H.png`, gelembung sapaan, Chat CS & FAQ Cepat |
| `dashboard/dashboard-sidebar.tsx` | Navigasi vertikal kiri Dashboard (logo `/icon/logo-2-webs-HEC.png`) |
| `dashboard/dashboard-header.tsx` | Header kanan atas Dashboard (Keranjang, Poin Belajar, Akun, Sign Out) |
| `dashboard/skill-module-radar.tsx` | Grafik Radar 4 skill (Speaking, Reading, Writing, Listening · L1–L5) |
| `dashboard/skill-practice-lab.tsx` | Komponen praktik interaktif Speaking, Reading, Writing, Listening, & Practice |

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
- Gunakan chat sebagai bantuan informasi, bukan alur pendaftaran atau checkout.
  Informasi harga, promo, jadwal, ketersediaan kelas, target skor, dan stok harus
  bersumber dari knowledge yang terverifikasi; jika tidak tersedia, arahkan
  pengguna untuk mengonfirmasi melalui WhatsApp admin.
- Widget chat mengumumkan pesan baru melalui live region, mendukung keyboard,
  dan menjaga session ID di `localStorage`; jangan menyimpan kredensial di sana.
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
