# Struktur Direktori Proyek

Dokumen ini merangkum lokasi file utama pada aplikasi Haliyora English Course.
Gunakan struktur ini sebagai referensi saat menambah halaman, komponen, data,
aset, atau dokumentasi.

```text
.
├── .github/
│   └── workflows/
│       └── ci.yml                       # CI lint, type-check, dan build
├── docs/
│   ├── deployment-vercel.md             # Setup Supabase dan deployment Vercel
│   ├── design-system.md                 # Fondasi visual dan pola aksesibilitas
│   ├── design.md                        # Arsitektur Auth, Dashboard, Katalog, & RAG
│   ├── project-structure.md             # Dokumen struktur direktori ini
│   ├── supabase-products.sql            # Skema dan seed katalog
│   ├── supabase-profiles.sql            # Skema dan kebijakan profil pengguna
│   ├── supabase-rag-knowledge.sql       # Knowledge chunks, pgvector, dan RPC
│   └── supabase-user-dashboard.sql      # Tracking Journey Lab, Radar Skill, & Poin Belajar
├── rag-service/
│   ├── app/
│   │   ├── db/                          # Embedding Ollama dan Supabase RPC
│   │   ├── graph/                       # State, node, dan workflow LangGraph
│   │   ├── memory/                      # Memori Redis dan fallback dev
│   │   ├── routes/                      # Endpoint Flask
│   │   ├── config.py
│   │   └── main.py
│   ├── scripts/
│   │   └── seed_and_test_retrieval.py
│   ├── tests/
│   │   └── test_chat.py
│   ├── .env.example
│   └── requirements.txt
├── public/
│   ├── asset-banner/
│   │   ├── banner-section-layout-chat-haiya.png    # Banner konsultasi Assistant Haiya Ai
│   │   ├── banner-section-layout-program.png       # Banner program "Mulai dari 100rb"
│   │   ├── banner-section-layout-promo.png         # Banner promo "Redeem Voucher"
│   │   └── banner-section-layout-tutor-online.png  # Banner mentor "Tutor Online"
│   ├── icon-logo-H.png                  # Maskot Haiya (Dashboard & Floating CS/FAQ)
│   ├── documents/
│   │   └── profil-company-haliyora-english-course.pdf
│   ├── education-Hub/
│   │   ├── image.md                     # Catatan aset Education Hub
│   │   └── logo-*.png
│   ├── icon/
│   │   ├── logo-2-webs-HEC.png          # Logo resmi HEC (Sidebar Dashboard)
│   │   ├── icon-logo-H.png              # Salinan maskot Haiya untuk aset di /icon/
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
│   │   │   ├── cs-chat/route.ts         # Proxy aman ke RAG service
│   │   │   └── produk-hec/route.ts
│   │   ├── components/
│   │   │   ├── auth/                    # Form dan komponen autentikasi (+ SiteHeader)
│   │   │   ├── dashboard/               # Sidebar, Header, Provider, Radar, & Practice Lab
│   │   │   ├── cs-chat-widget.tsx       # Floating Maskot CS Chat & FAQ Cepat (event hec-open-chat)
│   │   │   ├── section-banner.tsx       # Banner promosi + CTA overlay (program, promo, tutor, chat)
│   │   │   ├── ugc-arc-carousel.tsx     # Hero video UGC: carousel arc (scroll-snap, drag, play dialog)
│   │   │   ├── site-footer.tsx          # Footer utama (dipakai landing page + halaman sub-menu, prop anchorPrefix)
│   │   │   └── site-header.tsx          # Navbar utama (Dashboard, Program & Promo, Auth, badge keranjang)
│   │   ├── dashboard/                   # Rute terproteksi User-Account Dashboard
│   │   │   ├── layout.tsx
│   │   │   ├── page.tsx                 # Homepage Dashboard (Maskot & CTA)
│   │   │   ├── journey-lab/page.tsx     # Radar & riwayat belajar otomatis
│   │   │   ├── dictionary/              # Overview, vocabulary, pronunciation, grammar
│   │   │   ├── my-class/                # All learning, speaking, reading, writing, listening, practice, quiz
│   │   │   ├── program/page.tsx
│   │   │   ├── challenge/page.tsx
│   │   │   ├── certificate/page.tsx
│   │   │   ├── promo/page.tsx
│   │   │   ├── redeem-voucher/page.tsx
│   │   │   ├── about/page.tsx
│   │   │   └── account/                 # points, 2fa, security, change-password, faq
│   │   ├── blog/page.tsx                 # Halaman Blog & Tips (pakai BlogSection, SiteHeader, SiteFooter)
│   │   ├── education-hub/
│   │   ├── forgot-password/page.tsx
│   │   ├── kebijakan-privasi/page.tsx
│   │   ├── login/page.tsx
│   │   ├── produk-hec/katalog/page.tsx
│   │   ├── program/
│   │   ├── promo/
│   │   ├── register/page.tsx
│   │   ├── syarat-dan-ketentuan/page.tsx
│   │   ├── tentang-kami/
│   │   ├── globals.css
│   │   ├── layout.tsx
│   │   └── page.tsx
│   ├── data/
│   │   ├── company-profile.ts           # Profil, visi, misi, mentor, dan tim
│   │   ├── dashboard-learning.ts        # Modul kelas, dictionary, challenge, & quiz
│   │   ├── dashboard-navigation.ts      # Menu sidebar, dropdown akun, & FAQ cepat
│   │   ├── education-hub.ts             # Data Learning Path dan komunitas
│   │   ├── navigation.ts                # Menu dan kategori navigasi utama
│   │   ├── produk-hec.ts                # Preview katalog produk
│   │   └── site-content.ts              # Kontak, program, promo, dan testimoni
│   ├── lib/supabase/
│   │   ├── client.ts                    # Client Supabase browser
│   │   ├── config.ts                    # Konfigurasi environment Supabase
│   │   ├── middleware.ts                # Helper refresh sesi & proteksi rute /dashboard
│   │   ├── server.ts                    # Client Supabase server
│   │   └── queries/produk-hec.ts        # Query dan validasi katalog
│   ├── types/
│   │   ├── css.d.ts
│   │   ├── education-hub.ts
│   │   └── produk-hec.ts
│   └── proxy.ts                         # Next.js 16 Proxy penjaga autentikasi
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
  Termasuk `promo-popup.tsx` (+ `promo-popup.module.css`) untuk Promo Popup
  glassmorphism di landing page, dan `site-header.tsx` untuk navbar utama.
- Konten statis dan daftar pilihan dipisahkan ke `src/data/`.
- Integrasi Supabase berada di `src/lib/supabase/`.
- Orkestrasi AI, retrieval, serta memori percakapan berada di `rag-service/app/`.
- Skema Supabase berada di `docs/supabase-*.sql`.
- Aset publik statis berada di `public/` dan dirujuk melalui path absolut,
  misalnya `/icon-logo-H.png` (maskot Dashboard & Floating CS/FAQ) atau
  `/icon/logo-2-webs-HEC.png` (logo sidebar Dashboard).
- Banner section landing page berada di `public/asset-banner/` dan dirender
  oleh `src/app/components/section-banner.tsx` dengan CTA yang terhubung ke
  WhatsApp, anchor internal, atau event (`hec-open-promo`, `hec-open-chat`).
- Rute User-Account Dashboard berada di `src/app/dashboard/` dan dipetakan pada
  [`docs/design.md`](./design.md#6-peta-rute-dashboard--integrasi).
