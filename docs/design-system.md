# Haliyora English Course — Design System

Dokumen ini menjadi acuan implementasi visual, komponen, responsivitas,
aksesibilitas, aset, dan gerak untuk website Haliyora English Course (HEC).
Versi implementasi utama berada di `src/app/globals.css`; konten data HEC berada
di `src/data/site-content.ts`.

## 1. Prinsip desain

- Ramah, terpercaya, dan tegas: fokus pada kemudahan memilih program.
- Satu aksi utama yang jelas pada setiap bagian.
- Hierarki visual ringkas: hero, keunggulan, program, profil, paket, testimoni,
  FAQ, lalu konsultasi.
- Informasi kelas, harga, jadwal, dan target harus transparan serta memiliki
  status atau catatan verifikasi.
- Hindari efek dekoratif yang mengganggu keterbacaan atau interaksi.

## 2. Token visual

Token CSS utama didefinisikan sebagai custom properties pada
`:root` di `src/app/globals.css`.

| Peran | Token | Nilai |
| --- | --- | --- |
| Brand utama | `--color-brand` | `#1699a1` |
| Brand gelap | `--color-brand-dark` | `#0f777f` |
| Brand lembut | `--color-brand-soft` | `#ccfbf1` |
| Indigo | `--color-indigo` | `#353578` |
| Teks utama | `--color-ink` | `#0f172a` |
| Teks sekunder | `--color-ink-soft` | `#475569` |
| Teks muted | `--color-muted` | `#64748b` |
| Permukaan | `--color-surface` | `#ffffff` |
| Permukaan lembut | `--color-surface-soft` | `#f8fafc` |
| Garis | `--color-line` | `#e2e8f0` |
| CTA/oranye | `--color-orange` | `#ea580c` |
| Kartu | `--shadow-card` | `0 16px 40px rgb(15 23 42 / 7%)` |
| Sudut kartu | `--radius-card` | `20px` |
| Sudut pill | `--radius-pill` | `999px` |
| Lebar konten | `--content-width` | `1160px` |

Gunakan token semantik daripada membuat nilai hex atau bayangan acak di komponen.
Nilai Tailwind yang membentuk kartu kategori boleh dipertahankan bila sesuai
dengan tema program, tetapi warna utama HEC harus tetap konsisten.

## 3. Tipografi

`src/app/globals.css` menggunakan:

- **Inter**: heading, label, tombol, dan navigasi.
- **Source Sans Pro**: teks bacaan dan isi halaman.
- **JetBrains Mono**: elemen numerik atau label teknis yang memang membutuhkannya.

Ikuti urutan heading `h1 → h2 → h3`. Gunakan satu `h1` pada halaman utama.
Lebar teks bacaan sebaiknya dibatasi agar tidak terlalu panjang pada layar
desktop. Hindari menaikkan ukuran teks hanya untuk tampilan—pertahankan hierarki
dan line-height agar tetap mudah dibaca.

## 4. Layout dan komponen

- Konten utama dibungkus `.section-container`.
- Jarak antarbagian memakai `.section-space`.
- Gunakan CSS Grid atau Flexbox untuk responsivitas; hindari posisi absolut
  sebagai pengganti layout normal.
- Lebar konten desktop mengikuti `--content-width`.
- Pastikan tidak ada *horizontal overflow* pada viewport 320–1920px.
- Semua target interaktif di layar sentuh minimal `44 × 44px`.

Komponen utama:

| Komponen | Peran |
| --- | --- |
| `site-header.tsx` | Announcement, logo, navigasi desktop, dan menu mobile |
| `program-browser.tsx` | Tab kategori program dan kartu pilihan |
| `promotion-panel.tsx` | Informasi promo dan kode penawaran |
| `faq-section.tsx` | Pertanyaan umum dengan pola accordion |
| `consultation-form.tsx` | Pemilihan topik dan CTA konsultasi |
| `contact-links.tsx` | WhatsApp, email, dan kanal sosial |
| `Profil-Company.tsx` | Profil, filosofi, dan informasi perusahaan |
| `tutor-video-card.tsx` | Konten video tutor |
| `blog-section.tsx` | Artikel atau sorotan konten |
| `page-animations.tsx` | Efek reveal dan interaksi gerak halaman |

## 5. Warna dan kontras

- Gunakan teks gelap (`--color-ink`) pada permukaan putih atau lembut.
- Gunakan putih pada latar indigo, teal gelap, atau tombol primer.
- Oranye diperuntukkan bagi aksi utama dan penekanan yang memiliki kontras cukup.
- Teks normal mempertahankan rasio kontras minimal 4.5:1.
- Teks besar dan komponen UI mempertahankan rasio kontras minimal 3:1.
- Jangan mengandalkan warna sebagai satu-satunya penanda status, tab aktif,
  error, atau hasil interaksi.

## 6. Responsivitas

Breakpoints implementasi saat ini:

- `980px`: pengurangan navigasi/layout desktop.
- `760px`: layout mobile, menu, dan penyusunan ulang kartu.
- `520px`: optimasi layar kecil.
- Bagian akhir CSS: penguatan preferensi `prefers-reduced-motion`.

Gunakan pendekatan mobile-first saat menambah aturan baru. Periksa:

1. Header dan dropdown tidak menutupi konten.
2. Tab kategori dapat diakses dan tidak menyebabkan overflow.
3. Gambar mempertahankan rasio dan tidak menggeser layout.
4. Tombol WhatsApp dan CTA tetap terlihat serta tidak saling menumpuk.
5. Konten panjang tidak memotong heading atau paragraf.

## 7. Aksesibilitas

- Navigasi lengkap dapat dijalankan melalui `Tab`, `Shift+Tab`, `Enter`,
  `Space`, dan `Escape`.
- Gunakan `:focus-visible` yang jelas pada tautan, tab, dan tombol.
- Pertahankan atribut ARIA pada tab, panel, menu, accordion, dan status expanded.
- Gunakan `aria-hidden="true"` untuk ikon dekoratif.
- Berikan `alt` yang informatif untuk gambar bermakna; gunakan `alt=""` bila
  gambar hanya dekoratif atau logo memiliki teks alternatif melalui konteks.
- Jangan menghapus fokus atau membatasi penggeseran keyboard.
- Pastikan dropdown tertutup saat tautan dipilih atau pengguna menekan Escape.
- Gerakan tidak boleh menjadi satu-satunya cara memahami perubahan konten.

## 8. Gerak

Gunakan GSAP untuk reveal halaman, transisi elemen utama, dan animasi scroll.
GSAP harus dijalankan dalam `gsap.context()` di `useEffect` agar animasi dibersihkan
saat komponen unmount.

- Gunakan properti ringan: `opacity` dan `transform`.
- Pertahankan durasi singkat dan easing natural.
- Hindari gerak parallax besar atau perubahan layout setelah render.
- Jangan menyembunyikan konten permanen hanya karena script animasi gagal.
- Hormati `prefers-reduced-motion`:
  - Hilangkan atau sederhanakan transformasi dan transisi.
  - Pertahankan perubahan konten secara langsung.
  - Dukung `motion-safe`/`motion-reduce` pada Tailwind bila perlu.

## 9. Gambar dan aset

- Gunakan `next/image` untuk gambar lokal atau remote yang dikonfigurasi.
- Tetapkan `priority` pada gambar hero dan hindari prioritas berlebihan pada
  aset lain.
- Tentukan `sizes` agar browser memilih ukuran yang tepat.
- Gunakan format lokal dan optimasi bawaan Next.js; konfigurasi remote saat ini
  mencakup `images.unsplash.com`.
- Simpan logo dan ikon pada `public/icon/`.
- Simpan foto tim dan materi editorial pada `public/images/`.
- Simpan foto program pada root `public/` apabila digunakan sebagai aset kategori.
- Jangan menambahkan aset besar tanpa kebutuhan; optimalkan ukuran dan rasio
  gambar sebelum ditambahkan ke repository.

## 10. Elemen 3D dan particle

Elemen 3D digunakan sebagai aksen visual pada `ParticleField.tsx`,
`Icon3DGallery.tsx`, dan loader terkait.

- Muat komponen berat secara terpisah atau lazy bila memungkinkan.
- Batasi jumlah partikel, geometri, draw call, dan biaya render.
- Gunakan canvas atau elemen 3D sebagai dekorasi; konten tetap harus tersedia
  sebagai HTML biasa.
- Pastikan fallback tersedia jika WebGL tidak didukung.
- Jangan menjalankan loop 3D tanpa penghentian yang benar saat unmount.
- Hindari elemen dekoratif yang menyebabkan scroll, tab, atau screen reader
  mendapatkan fokus.

## 11. Konten dan WhatsApp

Gunakan helper `whatsappUrl(message)` untuk seluruh CTA WhatsApp agar nomor,
encoding, dan pesan tetap konsisten.

- Pisahkan data konten dari JSX pada `src/data/site-content.ts`.
- Jangan menulis angka WhatsApp, email, harga, atau promo langsung di komponen
  tanpa membutuhkannya sebagai referensi khusus.
- Pesan WhatsApp harus ringkas, relevan, dan mencantumkan konteks program.
- Angka, skor, sertifikasi, dan hasil testimoni wajib tervalidasi sebelum dipublikasi.
- Hindari klaim yang tidak dapat dibuktikan seperti jaminan skor atau kelulusan.

## 12. Checklist perubahan UI

Sebelum mengubah atau merilis halaman:

- Jalankan `npm run lint`, `npm run typecheck`, dan `npm run build`.
- Periksa desktop, tablet, dan mobile.
- Periksa keyboard, screen reader, dan state fokus.
- Periksa tab, dropdown, accordion, dan menu Escape.
- Periksa loading gambar, fallback, dan format responsif.
- Periksa reduced motion.
- Verifikasi tautan, nomor WhatsApp, harga, promo, jadwal, dan data testimoni.
