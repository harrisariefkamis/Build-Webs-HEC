# Haliyora English Course — Produk HEC

Dokumen arsitektur untuk katalog merchandise HEC pada Next.js App Router,
React 19, TypeScript, dan Supabase. Katalog bersifat publik dan baca-saja;
pemesanan diteruskan ke WhatsApp atau marketplace. Website ini tidak menerima
pembayaran dan tidak mengurangi stok.

## Struktur fitur

```text
docs/
├── supabase-products.sql             # Tabel, index, RLS, dan seed kategori
└── supabase-rag-knowledge.sql        # Knowledge chunks pgvector dan RPC retrieval
src/
├── app/
│   ├── api/
│   │   ├── cs-chat/route.ts          # Proxy POST menuju RAG service
│   │   └── produk-hec/route.ts       # GET /api/produk-hec
│   ├── components/
│   │   ├── product-catalog-grid.tsx  # Kartu, pilihan varian, dan keranjang lokal
│   │   ├── cs-chat-widget.tsx        # Widget chat CS HEC
│   │   └── site-header.tsx           # Navigasi Produk HEC → Katalog
│   └── produk-hec/katalog/page.tsx   # Halaman /produk-hec/katalog
├── data/
│   ├── navigation.ts                 # Grup menu dan sub-menu
│   └── produk-hec.ts                 # Produk pratinjau tanpa klaim harga
├── lib/supabase/
│   ├── client.ts                     # Client browser dengan public anon key
│   ├── config.ts                     # Pembacaan konfigurasi publik
│   ├── server.ts                     # Client server read-only dengan anon key
│   └── queries/produk-hec.ts         # Validasi filter dan query katalog
└── types/
    └── produk-hec.ts                 # Kategori, produk, filter, dan respons API
rag-service/
├── app/
│   ├── db/                           # Embedding Ollama dan RPC Supabase
│   ├── graph/                        # State, node, dan workflow LangGraph
│   ├── memory/                       # Memori chat Redis dan fallback lokal
│   └── routes/                       # Endpoint Flask
├── scripts/                          # Seed data dan uji retrieval
└── tests/                            # Unit test API chat
```

## Asisten layanan pelanggan RAG

- Sumber knowledge disimpan di `public.hec_knowledge_chunks`; embedding memakai
  `vector(768)` dari model Ollama `nomic-embed-text`.
- `match_hec_knowledge` melakukan cosine similarity dan hanya mengembalikan
  knowledge aktif. Jalankan `docs/supabase-rag-knowledge.sql` sebelum seeding.
- Flask mengorkestrasi load memory, retrieval, generation, eskalasi, dan save
  memory melalui LangGraph. Ollama menyediakan model `qwen2.5:7b`.
- Supabase adalah satu-satunya penyimpanan database persisten. Redis hanya
  menyimpan maksimal 10 pesan percakapan per session dengan TTL; fallback lokal
  digunakan untuk pengembangan tanpa Redis.
- Frontend menggunakan `POST /api/cs-chat` sebagai proxy ke `RAG_SERVICE_URL`.
  Service role key tetap berada di environment Python server dan tidak pernah
  dikirim ke browser.
- Seeder `rag-service/scripts/seed_and_test_retrieval.py` membangun knowledge
  dari program dan FAQ website serta metadata preview produk. Data preview tidak
  menyatakan harga, varian, stok, atau ketersediaan.
- Asisten tidak menyelesaikan pendaftaran atau pemesanan. Konfirmasi harga,
  promo, jadwal, ketersediaan kelas, dan komplain diarahkan kepada admin melalui
  helper WhatsApp di `src/data/site-content.ts`.

## Navigasi dan halaman

- Navigasi utama menyediakan **Produk HEC → Katalog** ke
  `/produk-hec/katalog`.
- Dropdown Produk HEC juga menyediakan tautan langsung ke setiap kategori.
- Beranda menyediakan ringkasan Produk HEC dan CTA menuju katalog.
- Halaman katalog menampilkan filter di atas grid produk dan hasil server-rendered.
- Hero memakai poster dari `public/produk/poster-1.png`; katalog pratinjau memakai
  gambar merchandise lokal dengan harga dan varian tetap ditandai belum tersedia.
- Filter utama menampilkan kategori dan urutan, sedangkan filter lainnya tersedia
  dalam disclosure yang dapat dibuka dan digunakan dengan keyboard.
- Filter dikirim melalui GET sehingga pilihan dapat dibagikan dan tetap berfungsi
  sebagai navigasi URL standar.
- Halaman menggunakan heading, label form, status keranjang, empty state, dan
  tautan pagination yang mempertahankan filter.

## Model data

### `product_categories`

Kategori berisi `id`, `name`, `sort_order`, dan `is_active`. Seed idempotent
menyediakan T-Shirt, Hoodie, Tumblr, Notebook Diary, Topi, Jacket Hoodie,
Mug Glass, dan Tote Bag. Jalankan ulang `docs/supabase-products.sql` pada
database yang sudah dibuat agar kategori Tote Bag ikut terdaftar.

### `products`

| Kolom | Makna |
| --- | --- |
| `id`, `slug` | Identitas stabil dan URL-friendly |
| `category_id` | Relasi ke kategori |
| `name`, `description` | Informasi produk |
| `price` | Harga rupiah berupa bilangan bulat; boleh `NULL` sampai terverifikasi |
| `gender` | `male`, `female`, `unisex`, atau `kids` |
| `colors`, `sizes` | Array pilihan warna dan ukuran |
| `activity` | `everyday`, `training`, `outdoor`, `school`, atau `work` |
| `store` | Toko utama: `hec`, `shopee`, atau `tokopedia` |
| `shipping_types` | Array: `courier`, `instant`, `pickup` |
| `image_url` | URL gambar publik |
| `purchase_links` | JSON object tautan `whatsapp`, `shopee`, dan/atau `tokopedia` |
| `is_active`, `published_at` | Kontrol publikasi; keduanya harus memenuhi kebijakan RLS |
| `created_at`, `updated_at` | Waktu pembuatan dan perubahan |

Seed SQL membuat kategori dan 13 produk aktif dari daftar merchandise, dengan
harga dalam bilangan rupiah dan gambar dari `public/produk/`. Seed produk
menggunakan `ON CONFLICT (slug) DO NOTHING` agar harga yang kemudian dikelola
di Supabase tidak tertimpa saat skrip dijalankan ulang. Perbarui kolom
`public.products.price` di Supabase untuk mengubah harga. Ukuran, warna, stok,
toko, dan tautan beli tetap memerlukan data terverifikasi. Tanpa kredensial
Supabase, aplikasi hanya menampilkan pratinjau gambar tanpa harga database.

## API katalog

`GET /api/produk-hec` menerima query berikut:

| Parameter | Contoh | Perilaku |
| --- | --- | --- |
| `category` | `t-shirt` | Kategori produk |
| `gender` | `unisex` | Gender yang cocok |
| `min_price`, `max_price` | `100000`, `500000` | Batas harga inklusif, rupiah |
| `color`, `size` | `navy`, `M` | Cocok persis terhadap elemen array |
| `activity` | `outdoor` | Kategori aktivitas |
| `store` | `shopee` | Toko utama |
| `shipping` | `courier` | Tipe pengiriman |
| `sort` | `newest`, `price_asc`, `price_desc` | Urut terbaru/harga |
| `page`, `page_size` | `1`, `16` | Pagination; ukuran halaman maksimal 48 |

Respons sukses berbentuk `{ products, count, page, pageSize, totalPages, source }`.
`count` adalah jumlah hasil setelah filter, sebelum pagination; `source` bernilai
`supabase` atau `preview`. Query tidak valid mendapatkan HTTP 400, sementara
kegagalan Supabase dicatat di server dan menghasilkan HTTP 500 yang aman.

## Keamanan dan akses database

- Jalankan `docs/supabase-products.sql` di Supabase SQL Editor.
- RLS aktif pada kedua tabel. Pengunjung anonim hanya dapat membaca produk aktif
  yang sudah memiliki `published_at` dan telah dipublikasikan.
- Kategori yang aktif dapat dibaca publik; produk yang belum dipublikasikan
  tetap tersembunyi oleh kebijakan tabel `products`.
- Tidak ada kebijakan tulis publik atau akses admin pada route API.
- API memakai anon/publishable key dan RLS. **Jangan** menaruh service-role key
  di `NEXT_PUBLIC_*`, bundle browser, atau repository.
- Pengelolaan produk dilakukan melalui Supabase Dashboard sampai ada kebutuhan
  dan autentikasi admin yang dirancang terpisah.
- Tautan marketplace diperiksa ulang di UI: hanya HTTPS dan hostname Shopee,
  Tokopedia, atau WhatsApp yang dikenal yang ditampilkan.
- Harga/total di browser bukan sumber pembayaran tepercaya. Konfirmasikan harga,
  stok, ongkir, dan varian sebelum transaksi.

## Konfigurasi lokal

1. Buat project Supabase dan jalankan SQL di atas.
2. Salin `.env.local.example` menjadi `.env.local`.
3. Isi URL project dan anon/publishable key dari pengaturan Supabase.
4. Tambahkan produk yang telah diverifikasi melalui Supabase Dashboard, set
   `is_active = true`, dan isi `published_at` untuk memublikasikannya.
5. Jalankan:

   ```bash
   npm ci
   npm run dev
   ```

`NEXT_PUBLIC_SUPABASE_URL` dan `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
(atau fallback `NEXT_PUBLIC_SUPABASE_ANON_KEY`) adalah variabel publik;
perlindungan data dilakukan oleh RLS, bukan dengan menganggap publishable atau
anon key sebagai rahasia. Gambar dari project Supabase standar diizinkan melalui
`*.supabase.co` pada `next.config.js`. Tambahkan remote pattern bila menggunakan
custom storage domain.

## CTA dan keranjang

- CTA WhatsApp memakai helper `whatsappUrl()` dan mengisi nama serta varian produk.
- Tautan Shopee/Tokopedia berasal dari `purchase_links`, bukan URL buatan.
- Keranjang disimpan di `localStorage` browser, berisi produk/varian dan
  kuantitas, lalu diringkas menjadi pesan pemesanan WhatsApp.
- Keranjang bukan sistem checkout, pembayaran, reservasi stok, atau order record.
  Jangan menyatakan pesanan berhasil sebelum dikonfirmasi oleh HEC.
