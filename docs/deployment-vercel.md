# Deployment Production: Supabase dan Vercel

Panduan ini menghubungkan katalog produk HEC yang sudah ada ke project Supabase
production dan deployment Next.js di Vercel. Integrasi menggunakan Data API
Supabase dan kebijakan Row Level Security (RLS); aplikasi tidak memerlukan
database password atau service-role key.

## 1. Siapkan Supabase production

1. Buat atau pilih project /build-webs-HEC production di Supabase Dashboard.
2. Buka **SQL Editor**, jalankan [`supabase-products.sql`](./supabase-products.sql),
   lalu pastikan tabel `public.products` dan `public.product_categories`
   tersedia. Skrip mengaktifkan RLS dan hanya memberi akses baca publik untuk
   kategori aktif dan produk yang sudah dipublikasikan.
3. Buka **Project Settings → API** dan salin Project URL serta publishable key
   (`sb_publishable_...`). Jika project masih memakai key legacy, anon key juga
   didukung sebagai `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
4. Isi data katalog yang sudah diverifikasi. Untuk menampilkan produk, set
   `is_active = true` dan isi `published_at`. Jangan menaruh data rahasia di
   kolom produk yang dapat dibaca publik.

## 2. Hubungkan repository ke Vercel

1. Import repository GitHub `harrisariefkamis/Build-Webs-HEC` ke Vercel.
2. Biarkan framework terdeteksi sebagai **Next.js** dan root directory sebagai
   root repository. Build memakai script `npm run build`; tidak perlu
   `vercel.json` khusus.
3. Di **Project Settings → Environment Variables**, tambahkan variabel berikut
   untuk environment **Production**:

   | Name | Value |
   | --- | --- |
   | `NEXT_PUBLIC_SUPABASE_URL` | Project URL dari Supabase |
   | `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Publishable key project |

   Untuk deployment Preview, gunakan project Supabase staging yang terpisah
   jika tersedia. Hindari menghubungkan preview publik ke database production.
4. Simpan variabel, lalu deploy atau redeploy production. Perubahan environment
   Vercel hanya berlaku pada deployment baru.
5. Setelah custom domain ditambahkan ke Vercel, periksa domain dan status
   deployment di Vercel Dashboard. Fitur autentikasi pengguna/OAuth tidak
   termasuk dalam integrasi katalog saat ini.

Publishable key dan legacy anon key memang digunakan oleh aplikasi publik;
akses database dibatasi oleh RLS. Jangan menaruh `service_role` key, database
password, atau token rahasia apa pun di variabel `NEXT_PUBLIC_*`, source
control, atau bundle browser. Rotasi credential jika pernah terpublikasi.

## 3. Verifikasi deployment

Setelah deployment siap:

1. Buka `https://<domain-production>/produk-hec/katalog` dan pastikan produk
   yang sudah dipublikasikan muncul.
2. Panggil `https://<domain-production>/api/produk-hec`. Respons sukses harus
   memiliki `"source":"supabase"`; `"source":"preview"` hanya untuk development
   lokal tanpa konfigurasi.
3. Uji satu filter, misalnya
   `https://<domain-production>/api/produk-hec?category=t-shirt`, dan pastikan
   hanya hasil yang cocok muncul.
4. Jika katalog gagal dimuat, lihat **Vercel → Deployments → Functions/Logs**,
   pastikan kedua environment variable terset pada environment Production,
   dan periksa kebijakan RLS serta status publikasi data di Supabase.

## Development lokal

Salin `.env.local.example` menjadi `.env.local`, ganti contoh URL dan key
dengan nilai project development/staging, lalu jalankan `npm run dev`. Jangan
gunakan credential production lokal kecuali memang diperlukan dan dikelola
secara aman.
