# Struktur Direktori Proyek

Dokumen ini merangkum lokasi file utama pada aplikasi Haliyora English Course.
Gunakan struktur ini sebagai referensi saat menambah halaman, komponen, data,
aset, atau dokumentasi.

```text
.
├── .github/
│   └── workflows/
│       └── ci.yml                     # CI lint, type-check, dan build
├── docs/
│   ├── deployment-vercel.md           # Setup Supabase dan deployment Vercel
│   ├── design-system.md               # Fondasi visual dan pola aksesibilitas
│   ├── project-structure.md           # Dokumen struktur direktori ini
│   ├── supabase-products.sql          # Skema dan seed katalog
│   ├── supabase-rag-knowledge.sql     # Knowledge chunks, pgvector, dan RPC
│   └── supabase-profiles.sql          # Skema dan kebijakan profil pengguna
├── rag-service/
│   ├── app/
│   │   ├── db/                         # Embedding Ollama dan Supabase RPC
│   │   ├── graph/                      # State, node, dan workflow LangGraph
│   │   ├── memory/                     # Memori Redis dan fallback dev
│   │   ├── routes/                     # Endpoint Flask
│   │   ├── config.py
│   │   └── main.py
│   ├── scripts/
│   │   └── seed_and_test_retrieval.py
│   ├── tests/
│   │   └── test_chat.py
│   ├── .env.example
│   └── requirements.txt
├── public/
│   ├── documents/
│   │   └── profil-company-haliyora-english-course.pdf
│   ├── education-Hub/
│   │   ├── image.md                   # Catatan aset Education Hub
│   │   └── logo-*.png
│   ├── icon/
│   │   ├── logo-*.png
│   │   ├── icon-*.png
│   │   └── karakter-3D-*.png
│   ├── images/
│   │   └── Foto profil, mentor, founder, dan tim
│   ├── produk/
│   │   └── Poster dan merchandise HEC
│   └── tutor-image/
│       ├── Foto kelas dan program
│       └── tutor-online-hec.mp4
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── auth/login-notification/route.ts
│   │   │   ├── cs-chat/route.ts        # Proxy aman ke RAG service
│   │   │   └── produk-hec/route.ts
│   │   ├── components/
│   │   │   ├── auth/                  # Form dan komponen autentikasi
│   │   │   ├── cs-chat-widget.tsx     # Widget chat lintas halaman
│   │   │   └── Komponen halaman utama dan fitur
│   │   ├── education-hub/
│   │   │   ├── learning-path/page.tsx
│   │   │   └── temu-community/page.tsx
│   │   ├── forgot-password/page.tsx
│   │   ├── kebijakan-privasi/page.tsx
│   │   ├── login/page.tsx
│   │   ├── produk-hec/katalog/page.tsx
│   │   ├── program/
│   │   │   ├── class-privat/page.tsx
│   │   │   └── class-reguler/page.tsx
│   │   ├── promo/
│   │   │   ├── paket-bulanan/page.tsx
│   │   │   └── paket-tahunan/page.tsx
│   │   ├── register/page.tsx
│   │   ├── syarat-dan-ketentuan/page.tsx
│   │   ├── tentang-kami/
│   │   │   ├── profil-company/page.tsx
│   │   │   └── teamwork/page.tsx
│   │   ├── globals.css
│   │   ├── layout.tsx
│   │   └── page.tsx
│   ├── data/
│   │   ├── company-profile.ts         # Profil, visi, misi, mentor, dan tim
│   │   ├── education-hub.ts           # Data Learning Path dan komunitas
│   │   ├── navigation.ts              # Menu dan kategori navigasi
│   │   ├── produk-hec.ts              # Preview katalog produk
│   │   └── site-content.ts            # Kontak, program, promo, dan testimoni
│   ├── lib/supabase/
│   │   ├── client.ts                  # Client Supabase browser
│   │   ├── config.ts                  # Konfigurasi environment Supabase
│   │   ├── server.ts                  # Client Supabase server
│   │   └── queries/produk-hec.ts      # Query dan validasi katalog
│   ├── types/
│   │   ├── css.d.ts
│   │   ├── education-hub.ts
│   │   └── produk-hec.ts
│   └── proxy.ts                        # Proxy sesi dan proteksi route
├── .env.local.example
├── .gitignore
├── design.md
├── eslint.config.mjs
├── next.config.js
├── package.json
├── postcss.config.js
├── README.md
├── tailwind.config.js
└── tsconfig.json
```

## Aturan penempatan file

- Route halaman dan layout App Router berada di `src/app/`.
- Komponen yang dipakai lintas halaman berada di `src/app/components/`.
- Konten statis dan daftar pilihan dipisahkan ke `src/data/`.
- Integrasi Supabase berada di `src/lib/supabase/`.
- Orkestrasi AI, retrieval, serta memori percakapan berada di `rag-service/app/`.
- Skema Supabase untuk knowledge RAG berada di `docs/supabase-rag-knowledge.sql`.
- Bentuk dan kontrak data TypeScript berada di `src/types/`.
- Aset publik statis berada di `public/` dan dirujuk melalui path absolut,
  misalnya `/produk/t-shirt-white.jpg`.
- Panduan operasional dan skema database berada di `docs/`.
- Konfigurasi framework dan build berada di root project.

## Konvensi penambahan fitur

1. Tambahkan data atau pilihan ke `src/data/` jika konten perlu dipisahkan dari JSX.
2. Tambahkan tipe data baru ke `src/types/`.
3. Gunakan `src/app/components/` untuk komponen UI dan interaksi yang terfokus.
4. Tambahkan route baru sebagai folder `page.tsx` di bawah `src/app/`.
5. Tambahkan aset lokal ke subfolder `public/` yang sesuai.
6. Perbarui navigasi pada `src/data/navigation.ts` bila halaman perlu muncul di menu.
7. Perbarui README dan dokumentasi terkait agar struktur dan variabel environment tetap akurat.
