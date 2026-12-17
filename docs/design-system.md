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
| `layout/site-header.tsx` | Announcement, navigasi, dropdown Promo (+Paket Belajar), Dashboard, & status akun |
| `layout/site-footer.tsx` | Footer utama (sosial, tautan jelajah/program/kontak, copyright); prop `anchorPrefix` untuk halaman sub-menu |
| `sections/section-banner.tsx` | Banner promosi + CTA overlay (varian `program`, `promo`, `tutor`, `chat`) dari `public/asset-banner/` |
| `sections/program-browser.tsx` | Tab kategori dan kartu program |
| `sections/promotion-panel.tsx` | Informasi promo |
| `consultation/consultation-form.tsx` | Pilihan topik konsultasi |
| `sections/faq-section.tsx` | Pertanyaan umum |
| `layout/contact-links.tsx` | Tautan kontak dan sosial |
| `sections/profile-company.tsx` | Profil perusahaan |
| `sections/ugc-arc-carousel.tsx` | Carousel video UGC melengkung (scroll-snap native + efek arc 3D, tombol play, dialog video tutor) |
| `sections/alumni-gallery.tsx` | Cerita Alumni 3D curved gallery (Card Fan): kartu gambar pendek mengipas, lingkaran play mengambang, CTA toska **Lihat Detail**, dialog detail |
| `sections/blog-section.tsx` | Grid artikel untuk halaman `/blog` (tidak lagi dirender di landing page) |
| `layout/page-animations.tsx` | Animasi halaman dengan GSAP |
| `consultation/cs-chat-widget.tsx` | Floating maskot `/icon-logo-H.png`, gelembung sapaan, Chat CS & FAQ Cepat |
| `dashboard/dashboard-sidebar.tsx` | Navigasi vertikal kiri Dashboard (logo `/icon/logo-2-webs-HEC.png`) |
| `dashboard/dashboard-header.tsx` | Header kanan atas Dashboard (Keranjang, Poin Belajar, Akun, Sign Out) |
| `dashboard/skill-module-radar.tsx` | Grafik Radar 4 skill (Speaking, Reading, Writing, Listening Â· L1â€“L5) |
| `dashboard/skill-practice-lab.tsx` | Komponen praktik interaktif Speaking, Reading, Writing, Listening, & Practice |

Pertahankan ID bagian yang dipakai oleh tautan internal saat mengubah urutan
atau nama bagian halaman.

### Pola banner section

Banner promosi memakai `src/app/components/sections/section-banner.tsx` dengan aset di
`public/asset-banner/` dan styling di `globals.css` (blok `.section-banner`).

- Wadah memakai `aspect-ratio` sesuai rasio gambar asli (3:1 untuk `program`,
  4:1 untuk `promo`/`tutor`, 25:4 untuk `chat`) agar gambar `fill` tidak
  terpotong, dibulatkan dengan `--radius-card` setara dan `--shadow-card`.
- CTA berupa pil dengan `min-height` 44 px, huruf Inter, warna
  `--color-indigo` di atas putih, dan posisi dalam persentase agar tetap
  sejajar dengan area kosong desain saat ukuran berubah. Varian `chat`
  memakai area transparan di atas pil yang sudah menyatu dengan gambar
  (label aksesibel lewat teks tersembunyi).
- Rasio aset: `program` 1200Ã—400 (3:1), `promo`/`tutor` 1200Ã—300 (4:1),
  `chat` 750Ã—120 (25:4); wadah `aspect-ratio` mengikuti rasio tersebut agar
  gambar `fill` tidak terpotong. `program` dan `chat` diimpor statis (bukan
  string path) sehingga URL media ber-hash otomatis saat aset diganti.
- CTA dapat berupa tautan (`href`, misalnya WhatsApp atau anchor `#program`)
  maupun tombol aksi (`event`, misalnya memicu event `hec-open-promo` atau
  `hec-open-chat` yang didengarkan komponen lain).
- Gambar berada di bawah fold: gunakan `next/image` dengan `fill`, `sizes`,
  dan `quality` yang wajar; jangan menambahkan `fetchpriority="high"`.
- Sampaikan isi teks pada gambar melalui `alt` yang informatif, sediakan
  indikator `:focus-visible`, dan nonaktifkan gerak translasi pada
  `prefers-reduced-motion`.

### Pola hero UGC & carousel arc

- Section `#tentang` (`.strength-section`) memakai latar gradasi biru toska ke
  putih lembut; blok hero `.ugc-hero` dibingkai garis gradasi kuning hangat
  (`border-box` gradient) dengan badge pil, judul **Pikat Audiens dengan Video
  Memukau**, dan CTA toska menuju `#konsultasi`.
- `ugc-arc-carousel.tsx` (client) memakai scroller native
  `overflow-x: auto` + `scroll-snap-type: x mandatory` + `overscroll-behavior-x:
  contain`; efek arc/3D (rotate, `rotateY`, lift, scale, opacity) dihitung per
  frame dari jarak kartu ke pusat viewport lewat `requestAnimationFrame`, dan
  dimatikan pada `prefers-reduced-motion`.
- Kontrol: tombol prev/next melingkar, penanda slide (`aria-current`), tombol
  pil "Geser untuk jelajah", tombol play pada tiap kartu yang membuka `<dialog>`
  video (`/tutor-image/tutor-online-hec.mp4`), status `role="status"`
  `aria-live="polite"` yang diumumkan setelah scroll berhenti, serta dukungan
  drag mouse (`pointer events` â†’ `scrollLeft`).
- Kartu vertikal `aspect-ratio: 9 / 14` memakai `next/image` `fill` dengan
  `sizes` dan `quality 75`; seluruh gambar berada di bawah fold (tanpa
  `fetchpriority`).

### Pola Cerita Alumni â€” 3D curved gallery (Card Fan)

- Section `#testimoni` (`.alumni-gallery-section`) **tanpa latar belakang dan
  tanpa bingkai berwarna**; konten diletakkan langsung di atas latar halaman.
- Header `.alumni-gallery-head` berisi badge pil **Cerita Alumni**, judul tebal
  `.alumni-title` (font-weight 800, potongan teks bergradasi toska), dan CTA
  **Lihat Detail** `.alumni-cta` bergradasi biru toska yang membuka `<dialog>`
  detail untuk kartu aktif.
- `alumni-gallery.tsx` (client) menyusun kartu sebagai kipas (**card fan**):
  `.alumni-stage` (`perspective: 1400px`, `touch-action: pan-y`) dan
  `.alumni-slide` berposisi absolut di tengah dengan `transform-origin: 50% 118%`.
  State `position` (angka kontinu, awal di kartu tengah) menghasilkan
  `offset = index - position` per kartu, lalu inline style
  `translateX(offset * var(--fan-spread))`,
  `translateY(|offset| * var(--fan-drop))`, `rotate(offset * 16deg)`,
  `rotateY(offset * -10deg)`, `scale`, `opacity`, dan `z-index`; transisi CSS
  520ms `cubic-bezier(0.22, 0.9, 0.24, 1)`. `--fan-spread` dan
  `--fan-drop` diatur via media query (ponsel vs â‰¥ 761px).
- Kartu gambar pendek `aspect-ratio: 3 / 4` (`next/image` `fill`, `sizes`
  `(max-width: 760px) 54vw, 232px`) memuat overlay nama/detail dan tombol
  lingkaran mengambang `.alumni-float-play` (gradasi toska, animasi float hanya
  pada `prefers-reduced-motion: no-preference`) untuk membuka detail.
- Kontrol: panah melingkar prev/next (z-index di atas kartu, `:disabled` di
  ujung), penanda slide dengan `aria-current`, tombol pil **Geser untuk
  jelajah** dengan ikon bulat, drag horizontal mouse/sentuh (mulai di ambang
  6px lalu `setPointerCapture`, posisi kontinu, snap ke kartu terdekat, klik
  setelah drag diabaikan via `onClickCapture`), dan keyboard
  `ArrowLeft`/`ArrowRight`/`Home`/`End`; status `role="status"
  aria-live="polite"` dan `:focus-visible` kuning/toska di semua kontrol.
- Kartu dengan jarak > 1.5 langkah diberi `aria-hidden` dan `tabIndex={-1}`.
  Dialog `.alumni-dialog` (`showModal()`) menampilkan gambar, rating bintang,
  nama, detail, kutipan, avatar inisial, dan CTA **Konsultasi Sekarang**
  (`#konsultasi`), dengan `::backdrop` blur gelap toska dan animasi masuk hanya
  saat `prefers-reduced-motion: no-preference`.

## Responsivitas dan aksesibilitas

- Periksa layout di ponsel, tablet, dan desktop; pastikan konten tetap terbaca
  dan tidak menyebabkan scroll horizontal.
- Sediakan target sentuh yang nyaman, idealnya minimal 44 Ã— 44 piksel.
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

Animasi GSAP halaman berada di `src/app/components/layout/page-animations.tsx`.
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
- `ParticleField` sudah dinonaktifkan (dihapus dari landing page). Elemen 3D
  pada `icons/icon-3d.tsx` dan `icons/icon-3d-gallery.tsx` bersifat dekoratif. Jaga kompleksitasnya, jangan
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


