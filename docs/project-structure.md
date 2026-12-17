# Struktur Direktori Proyek

Dokumen ini merangkum struktur folder dan file utama pada aplikasi Haliyora
English Course (HEC). Gunakan struktur ini sebagai referensi saat menambah
halaman, komponen, data, aset, atau dokumentasi.

> Pohon direktori di bawah ini **diperbarui otomatis** oleh
> `npm run docs:sync` (script `scripts/sync-docs.mjs`). Jangan edit bagian di
> antara penanda `AUTO:STRUCTURE` secara manual.

<!-- AUTO:STRUCTURE:START -->
```text
├── .github/
│   └── workflows/
│       └── ci.yml
├── docs/
│   ├── deployment-vercel.md
│   ├── design-system.md
│   ├── design.md
│   ├── project-structure.md
│   ├── prompt-system.md
│   ├── supabase-products.sql
│   ├── supabase-profiles.sql
│   ├── supabase-rag-knowledge.sql
│   └── supabase-user-dashboard.sql
├── public/
│   ├── asset-banner/
│   ├── documents/
│   ├── education-Hub/
│   ├── icon/
│   ├── images/
│   ├── produk/
│   └── tutor-image/
├── rag-service/
│   ├── app/
│   │   ├── db/
│   │   │   ├── __init__.py
│   │   │   └── supabase_client.py
│   │   ├── graph/
│   │   │   ├── __init__.py
│   │   │   ├── nodes.py
│   │   │   ├── state.py
│   │   │   └── workflow.py
│   │   ├── memory/
│   │   │   ├── __init__.py
│   │   │   └── redis_memory.py
│   │   ├── routes/
│   │   │   ├── __init__.py
│   │   │   └── chat_route.py
│   │   ├── __init__.py
│   │   ├── config.py
│   │   └── main.py
│   ├── scripts/
│   │   └── seed_and_test_retrieval.py
│   ├── tests/
│   │   └── test_chat.py
│   ├── .env
│   ├── .env.example
│   ├── README.md
│   ├── requirements.txt
│   └── run.py
├── scripts/
│   └── sync-docs.mjs
├── src/
│   ├── app/
│   │   ├── (auth)/
│   │   │   ├── forgot-password/
│   │   │   │   └── page.tsx
│   │   │   ├── login/
│   │   │   │   └── page.tsx
│   │   │   ├── register/
│   │   │   │   └── page.tsx
│   │   │   └── layout.tsx
│   │   ├── api/
│   │   │   ├── auth/
│   │   │   │   └── login-notification/
│   │   │   │       └── route.ts
│   │   │   ├── cs-chat/
│   │   │   │   └── route.ts
│   │   │   └── produk-hec/
│   │   │       └── route.ts
│   │   ├── auth/
│   │   │   └── callback/
│   │   │       └── route.ts
│   │   ├── blog/
│   │   │   └── page.tsx
│   │   ├── components/
│   │   │   ├── auth/
│   │   │   │   ├── auth-forgot-password-form.tsx
│   │   │   │   ├── auth-register-form.tsx
│   │   │   │   ├── auth-ui.tsx
│   │   │   │   ├── auth-webs-hec-authentication.module.css
│   │   │   │   └── auth-webs-hec-authentication.tsx
│   │   │   ├── consultation/
│   │   │   │   ├── consultation-assistant.module.css
│   │   │   │   ├── consultation-assistant.tsx
│   │   │   │   ├── consultation-form.tsx
│   │   │   │   └── cs-chat-widget.tsx
│   │   │   ├── dashboard/
│   │   │   │   ├── dashboard-header.tsx
│   │   │   │   ├── dashboard-provider.tsx
│   │   │   │   ├── dashboard-shell.tsx
│   │   │   │   ├── dashboard-sidebar.tsx
│   │   │   │   ├── dashboard.css
│   │   │   │   ├── skill-module-radar.tsx
│   │   │   │   └── skill-practice-lab.tsx
│   │   │   ├── icons/
│   │   │   │   ├── icon-3d-gallery.tsx
│   │   │   │   └── icon-3d.tsx
│   │   │   ├── layout/
│   │   │   │   ├── contact-links.tsx
│   │   │   │   ├── page-animations.tsx
│   │   │   │   ├── site-footer.tsx
│   │   │   │   └── site-header.tsx
│   │   │   ├── legal/
│   │   │   │   ├── legal-document.module.css
│   │   │   │   └── legal-document.tsx
│   │   │   ├── navbar/
│   │   │   │   ├── EducationHubDropdown.tsx
│   │   │   │   ├── HubItemCard.tsx
│   │   │   │   └── index.ts
│   │   │   ├── products/
│   │   │   │   └── product-catalog-grid.tsx
│   │   │   ├── program/
│   │   │   │   ├── program-subpage.tsx
│   │   │   │   └── promo-package-page.tsx
│   │   │   ├── promo/
│   │   │   │   ├── promo-popup.module.css
│   │   │   │   └── promo-popup.tsx
│   │   │   └── sections/
│   │   │       ├── alumni-gallery.tsx
│   │   │       ├── blog-section.tsx
│   │   │       ├── faq-section.tsx
│   │   │       ├── profile-company.tsx
│   │   │       ├── program-browser.tsx
│   │   │       ├── promotion-panel.tsx
│   │   │       ├── section-banner.tsx
│   │   │       ├── skill-icon-gallery.tsx
│   │   │       └── ugc-arc-carousel.tsx
│   │   ├── dashboard/
│   │   │   ├── about/
│   │   │   │   └── page.tsx
│   │   │   ├── account/
│   │   │   │   ├── 2fa/
│   │   │   │   │   └── page.tsx
│   │   │   │   ├── change-password/
│   │   │   │   │   └── page.tsx
│   │   │   │   ├── faq/
│   │   │   │   │   └── page.tsx
│   │   │   │   ├── points/
│   │   │   │   │   └── page.tsx
│   │   │   │   └── security/
│   │   │   │       └── page.tsx
│   │   │   ├── certificate/
│   │   │   │   └── page.tsx
│   │   │   ├── challenge/
│   │   │   │   └── page.tsx
│   │   │   ├── dictionary/
│   │   │   │   ├── grammar/
│   │   │   │   │   └── page.tsx
│   │   │   │   ├── pronunciation/
│   │   │   │   │   └── page.tsx
│   │   │   │   ├── vocabulary/
│   │   │   │   │   └── page.tsx
│   │   │   │   └── page.tsx
│   │   │   ├── journey-lab/
│   │   │   │   └── page.tsx
│   │   │   ├── my-class/
│   │   │   │   ├── listening/
│   │   │   │   │   └── page.tsx
│   │   │   │   ├── practice/
│   │   │   │   │   └── page.tsx
│   │   │   │   ├── quiz/
│   │   │   │   │   └── page.tsx
│   │   │   │   ├── reading/
│   │   │   │   │   └── page.tsx
│   │   │   │   ├── speaking/
│   │   │   │   │   └── page.tsx
│   │   │   │   ├── writing/
│   │   │   │   │   └── page.tsx
│   │   │   │   └── page.tsx
│   │   │   ├── program/
│   │   │   │   └── page.tsx
│   │   │   ├── promo/
│   │   │   │   └── page.tsx
│   │   │   ├── redeem-voucher/
│   │   │   │   └── page.tsx
│   │   │   ├── layout.tsx
│   │   │   └── page.tsx
│   │   ├── education-hub/
│   │   │   ├── learning-path/
│   │   │   │   └── page.tsx
│   │   │   └── temu-community/
│   │   │       └── page.tsx
│   │   ├── kebijakan-privasi/
│   │   │   └── page.tsx
│   │   ├── produk-hec/
│   │   │   └── katalog/
│   │   │       └── page.tsx
│   │   ├── program/
│   │   │   ├── class-privat/
│   │   │   │   └── page.tsx
│   │   │   └── class-reguler/
│   │   │       └── page.tsx
│   │   ├── promo/
│   │   │   ├── paket-bulanan/
│   │   │   │   └── page.tsx
│   │   │   └── paket-tahunan/
│   │   │       └── page.tsx
│   │   ├── syarat-dan-ketentuan/
│   │   │   └── page.tsx
│   │   ├── tentang-kami/
│   │   │   ├── profil-company/
│   │   │   │   └── page.tsx
│   │   │   └── teamwork/
│   │   │       └── page.tsx
│   │   ├── verify-email/
│   │   │   ├── page.tsx
│   │   │   └── verify-email-client.tsx
│   │   ├── globals.css
│   │   ├── layout.tsx
│   │   └── page.tsx
│   ├── data/
│   │   ├── company-profile.ts
│   │   ├── dashboard-learning.ts
│   │   ├── dashboard-navigation.ts
│   │   ├── education-hub.ts
│   │   ├── navigation.ts
│   │   ├── produk-hec.ts
│   │   └── site-content.ts
│   ├── lib/
│   │   └── supabase/
│   │       ├── queries/
│   │       │   └── produk-hec.ts
│   │       ├── client.ts
│   │       ├── config.ts
│   │       ├── middleware.ts
│   │       └── server.ts
│   ├── types/
│   │   ├── css.d.ts
│   │   ├── education-hub.ts
│   │   └── produk-hec.ts
│   └── proxy.ts
├── .env.local
├── .env.local.example
├── .eslintrc.json
├── .gitignore
├── AGENTS.md
├── design.md
├── eslint.config.mjs
├── LICENSE
├── next.config.js
├── package-lock.json
├── package.json
├── postcss.config.js
├── README.md
├── tailwind.config.js
└── tsconfig.json
```

> Terakhir disinkronkan otomatis oleh `npm run docs:sync` pada 2026-12-17T13:30:31.462Z.
<!-- AUTO:STRUCTURE:END -->

## Aturan penempatan file

- Route halaman, layout, dan API App Router berada di `src/app/`.
  - Route group `(auth)` menaungi `/login`, `/register`, dan `/forgot-password`.
  - Rute User-Account Dashboard berada di `src/app/dashboard/` dan dipetakan
    pada [`docs/design.md`](./design.md#6-peta-rute-dashboard--integrasi).
- Komponen dipakai lintas halaman berada di `src/app/components/` dan
  dikelompokkan per fitur:
  - `layout/` — navbar (`site-header`), footer, animasi halaman, kontak sosial.
  - `navbar/` — dropdown Education Hub dan kartu itemnya.
  - `sections/` — section landing page (banner, promo panel, UGC carousel,
    cerita alumni, FAQ, blog, program browser, galeri ikon, profil company).
  - `consultation/` — form/asesor konsultasi dan floating CS chat widget.
  - `promo/` — promo popup glassmorphism (+ CSS module).
  - `products/` — grid katalog produk.
  - `program/` — sub-halaman program dan halaman paket promo.
  - `legal/` — dokumen legal (+ CSS module).
  - `icons/` — ilustrasi ikon 3D dan galerinya.
  - `auth/` dan `dashboard/` — komponen autentikasi serta shell Dashboard.
- Konten statis dan daftar pilihan dipisahkan ke `src/data/`.
- Integrasi Supabase berada di `src/lib/supabase/`.
- Tipe TypeScript bersama berada di `src/types/`.
- Orkestrasi AI, retrieval, serta memori percakapan berada di `rag-service/app/`.
- Skema Supabase berada di `docs/supabase-*.sql`.
- Script sinkronisasi dokumentasi berada di `scripts/sync-docs.mjs`.
- Aset publik statis berada di `public/` dan dirujuk melalui path absolut,
  misalnya `/icon-logo-H.png` (maskot Dashboard & Floating CS/FAQ) atau
  `/icon/logo-2-webs-HEC.png` (logo sidebar Dashboard).
- Banner section landing page berada di `public/asset-banner/` dan dirender
  oleh `src/app/components/sections/section-banner.tsx` dengan CTA yang
  terhubung ke WhatsApp, anchor internal, atau event (`hec-open-promo`,
  `hec-open-chat`).
- Particle field (`ParticleField` / `particle-field-loader`) dinonaktifkan
  sengaja agar landing page tetap ringan dan bersih; jangan impor ulang tanpa
  keputusan desain baru.
