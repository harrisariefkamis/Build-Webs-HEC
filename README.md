# Haliyora English Course

Website profil dan layanan Haliyora English Course (HEC) dengan katalog
merchandise, autentikasi Supabase, dan asisten layanan pelanggan berbasis RAG.
Frontend menggunakan Next.js App Router; layanan AI berjalan terpisah sebagai
microservice Python.

## Fitur utama

- Program Bahasa Inggris anak, remaja, dewasa, persiapan ujian, privat, dan korporat.
- Informasi profil, tutor, promo, testimoni, FAQ, Education Hub, dan konsultasi WhatsApp.
- Katalog Produk HEC dengan filter, pagination, preview lokal, dan keranjang WhatsApp.
- Autentikasi Supabase untuk masuk, pendaftaran akun, reset kata sandi, dan OAuth.
- Chat CS berbasis LangGraph, Ollama, Supabase `pgvector`, dan Redis.
- Responsif, navigasi keyboard, reduced motion, dan metadata SEO.

## Teknologi

| Area | Teknologi |
| --- | --- |
| Frontend | Next.js 16, React 19, TypeScript |
| Styling | Tailwind CSS 3, PostCSS, CSS kustom |
| Animasi dan visual | GSAP, Three.js, React Three Fiber |
| Produk dan autentikasi | Supabase |
| RAG service | Python, Flask, LangGraph, LangChain Core |
| Chat dan embedding | Ollama `qwen2.5:7b`, `nomic-embed-text` |
| Knowledge store | Supabase PostgreSQL dengan ekstensi `pgvector` |
| Memori percakapan | Redis dengan fallback in-memory untuk pengembangan |

## Struktur proyek

```text
.
├── docs/                       # Panduan, SQL Supabase, dan dokumentasi
├── rag-service/
│   ├── app/                    # Flask, LangGraph, memori, dan Supabase
│   ├── scripts/                # Seed knowledge dan uji retrieval
│   └── tests/                  # Unit test pytest
├── public/                     # Gambar, ikon, video, dan dokumen
└── src/
    ├── app/                    # Halaman, API Next.js, dan komponen
    ├── data/                   # Konten program, FAQ, dan produk
    ├── lib/supabase/           # Client dan query katalog
    └── types/                  # Tipe TypeScript
```

Rincian direktori: [`docs/project-structure.md`](./docs/project-structure.md).

## Prasyarat

- Node.js 20.9 atau lebih baru dan npm.
- Python 3.10 atau lebih baru.
- Ollama dengan model chat dan embedding yang digunakan proyek.
- Redis untuk memori percakapan persisten sementara.
- Project Supabase PostgreSQL untuk data aplikasi dan knowledge RAG.

## Menjalankan frontend

```powershell
npm ci
Copy-Item .env.local.example .env.local
npm run dev
```

Buka <http://localhost:3000>. `RAG_SERVICE_URL` harus mengarah ke layanan
Python yang berjalan, default-nya `http://127.0.0.1:5001`.

## Menyiapkan Supabase dan knowledge RAG

Di Supabase SQL Editor jalankan:

1. [`docs/supabase-products.sql`](./docs/supabase-products.sql) untuk katalog.
2. [`docs/supabase-profiles.sql`](./docs/supabase-profiles.sql) untuk profil akun.
3. [`docs/supabase-rag-knowledge.sql`](./docs/supabase-rag-knowledge.sql)
   untuk tabel knowledge, `pgvector`, RLS, dan RPC pencarian.

Tabel `hec_knowledge_chunks` adalah knowledge store persisten untuk RAG.
Jalankan seeder setelah Ollama, Supabase, dan model embedding siap; seeder
mengambil program, FAQ, serta pratinjau produk dari sumber di `src/`:

```powershell
python rag-service/scripts/seed_and_test_retrieval.py
```

Harga, promo, jadwal, ketersediaan kelas, target skor, serta stok hanya boleh
dijawab bila tercantum pada sumber knowledge yang aktif. Data preview produk
tidak menyatakan harga, stok, atau varian yang terkonfirmasi. Chat mengarahkan
pendaftaran, pemesanan, keluhan, dan konfirmasi terkini kepada admin HEC.

## Menjalankan RAG service

```powershell
Set-Location rag-service
py -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
Copy-Item .env.example .env
ollama pull qwen2.5:7b
ollama pull nomic-embed-text
python -m app.main
```

Atur `.env` pada `rag-service/`:

- `PORT`, `OLLAMA_BASE_URL`, `OLLAMA_CHAT_MODEL`, `OLLAMA_EMBED_MODEL`.
- `SUPABASE_URL` dan `SUPABASE_SERVICE_ROLE_KEY` untuk service Python.
- `REDIS_URL` dan `CHAT_MEMORY_TTL` untuk memori chat.
- `HOST=0.0.0.0` bila deployment container perlu menerima koneksi internal.
- `CORS_ORIGINS` bila perlu mengizinkan origin selain localhost.

Service role Supabase hanya digunakan pada Python server-side. Jangan taruh key
itu di `.env.local`, variabel `NEXT_PUBLIC_*`, bundle browser, atau repository.
Redis digunakan hanya sebagai memori percakapan ber-TTL; Supabase tetap menjadi
satu-satunya database persisten. Fallback in-memory hanya cocok untuk dev
single-process dan hilang saat proses restart. Batasi Redis ke jaringan internal,
dan jangan gunakan chat untuk mengirim kata sandi atau rahasia pribadi.

Pemeriksaan layanan:

- Flask health: <http://127.0.0.1:5001/health>
- Next.js proxy: `POST /api/cs-chat`

## Verifikasi

```powershell
# Root project
npm run lint
npm run typecheck
npm run build

# Di rag-service/ dengan virtual environment aktif
pytest
```

## Deploy

Next.js mengakses Python service dari server melalui `RAG_SERVICE_URL`; URL
localhost hanya berfungsi untuk development lokal. Saat deployment, host RAG
service di lingkungan yang dapat dijangkau backend Next.js, atur kredensial
server-only, dan jangan mengekspos Supabase service-role key. Panduan frontend
dan Supabase: [`docs/deployment-vercel.md`](./docs/deployment-vercel.md).

## Dokumentasi terkait

- [`docs/design-system.md`](./docs/design-system.md) — Token visual dan pola UI.
- [`docs/project-structure.md`](./docs/project-structure.md) — Struktur direktori.
- [`docs/supabase-rag-knowledge.sql`](./docs/supabase-rag-knowledge.sql) — Skema knowledge RAG.
- [`design.md`](./design.md) — Arsitektur katalog Produk HEC dan integrasi.

## Lisensi

Proyek menggunakan lisensi MIT. Lihat [`LICENSE`](./LICENSE).
