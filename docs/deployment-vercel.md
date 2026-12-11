# Deployment Production: Supabase dan Vercel

Panduan ini menghubungkan katalog produk dan autentikasi pengguna HEC ke project
Supabase production serta deployment Next.js di Vercel. Aplikasi menggunakan
Data API Supabase, Row Level Security (RLS), dan sesi autentikasi berbasis
cookie. Frontend Next.js tidak memerlukan database password atau service-role
key; Python RAG service menggunakan service-role key server-side untuk seeding
dan retrieval knowledge.

## 1. Siapkan Supabase production

1. Buat atau pilih project /build-webs-HEC production di Supabase Dashboard.
2. Buka **SQL Editor**, jalankan [`supabase-products.sql`](./supabase-products.sql),
   lalu pastikan tabel `public.products` dan `public.product_categories`
   tersedia. Skrip mengaktifkan RLS dan hanya memberi akses baca publik untuk
   kategori aktif dan produk yang sudah dipublikasikan.
3. Jalankan [`supabase-profiles.sql`](./supabase-profiles.sql) untuk membuat
   `public.profiles`, kebijakan RLS profil pribadi, serta trigger yang membuat
   profil saat pengguna baru dibuat di Supabase Auth. Trigger menyimpan data
   dari `raw_user_meta_data` dan mencatat waktu persetujuan di database.
4. Jalankan [`supabase-user-dashboard.sql`](./supabase-user-dashboard.sql) untuk
   membuat tabel tracking Journey Lab (`skill_progress`, `learning_module_progress`,
   `user_learning_stats`, `point_transactions`, `voucher_redemptions`,
   `user_certificates`), trigger otomatis radar & poin, serta RPC belajar.
5. Jalankan [`supabase-rag-knowledge.sql`](./supabase-rag-knowledge.sql) untuk
   mengaktifkan `pgvector`, tabel knowledge, RLS, dan RPC retrieval.
5. Buka **Project Settings → API** dan salin Project URL serta publishable key
   (`sb_publishable_...`). Jika project masih memakai key legacy, anon key juga
   didukung sebagai `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
6. Isi data katalog yang sudah diverifikasi. Untuk menampilkan produk, set
   `is_active = true` dan isi `published_at`. Jangan menaruh data rahasia di
   kolom produk yang dapat dibaca publik.
7. Untuk mengaktifkan RAG, siapkan Python service, Ollama, dan Redis pada
   lingkungan terpisah yang aman. Seed knowledge ke tabel `hec_knowledge_chunks`
   setelah model embedding tersedia.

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
   | `HEC_SMTP_HOST` | Host SMTP khusus untuk email pemberitahuan login |
   | `HEC_SMTP_PORT` | Port SMTP, biasanya `465` atau `587` |
   | `HEC_SMTP_USER` | Nama pengguna SMTP |
   | `HEC_SMTP_PASSWORD` | Kata sandi SMTP |
   | `HEC_SMTP_FROM` | Alamat pengirim yang diizinkan penyedia SMTP |
   | `RAG_SERVICE_URL` | URL HTTPS layanan Python RAG |

   Untuk deployment Preview, gunakan project Supabase staging yang terpisah
   jika tersedia. Hindari menghubungkan preview publik ke database production.
   Variabel SMTP adalah rahasia server-only; jangan menambahkan awalan
   `NEXT_PUBLIC_` atau mengirimkannya melalui browser.
   `RAG_SERVICE_URL` harus mengarah ke endpoint yang dapat diakses dari backend
   Next.js. URL `localhost` hanya berlaku saat development lokal. Deploy Python,
   Ollama, dan Redis secara terpisah; CORS bukan pengganti autentikasi antarservice.
   Simpan `SUPABASE_SERVICE_ROLE_KEY` hanya di environment Python server dan
   jangan mengeksposnya ke browser atau repository.
4. Simpan variabel, lalu deploy atau redeploy production. Perubahan environment
   Vercel hanya berlaku pada deployment baru.
5. Setelah custom domain ditambahkan ke Vercel, periksa domain dan status
   deployment di Vercel Dashboard.

## 3. Aktifkan autentikasi email dan OAuth

1. Di Supabase Dashboard, buka **Authentication → URL Configuration**:
   - Atur **Site URL** ke domain utama HEC.
   - Tambahkan URL callback aplikasi yang digunakan, misalnya
     `http://localhost:3000/login` untuk lokal dan
     `https://<domain-production>/login` untuk production, ke **Redirect URLs**.
     Tambahkan URL preview secara spesifik bila memang digunakan.
2. Pastikan provider email aktif di **Authentication → Sign In / Providers**.
   Aktifkan konfirmasi email dan custom SMTP Supabase untuk mengirim email
   konfirmasi pendaftaran serta reset kata sandi. Variabel `HEC_SMTP_*` di
   Vercel dipakai route server HEC untuk email pemberitahuan setelah login;
   keduanya dapat menggunakan akun SMTP yang sama jika penyedia
   mengizinkannya. Gunakan port `465` untuk TLS atau `587` untuk STARTTLS dan
   alamat pengirim yang telah diizinkan penyedia.
3. Untuk Google, Facebook, dan GitHub, buat aplikasi OAuth pada dashboard
   penyedia masing-masing. Daftarkan callback URL Supabase
   (`https://<project-ref>.supabase.co/auth/v1/callback`) di aplikasi OAuth,
   lalu aktifkan providernya di **Authentication → Sign In / Providers** dan
   masukkan Client ID serta Client Secret di dashboard Supabase.
   - Facebook harus mengizinkan izin email.
   - Google perlu mengizinkan domain aplikasi pada konfigurasi OAuth.
   - GitHub menggunakan callback URL yang ditampilkan pada pengaturan provider
     Supabase.
4. Jangan menaruh Client Secret penyedia OAuth di `.env.local`, variabel
   `NEXT_PUBLIC_*`, atau kode aplikasi. Rahasia provider hanya disimpan di
   pengaturan Auth Supabase.

Tombol Google, Facebook, dan GitHub sudah memulai OAuth melalui Supabase Auth.
Tombol tidak dapat menyelesaikan autentikasi sampai masing-masing provider
diaktifkan dan memiliki kredensial valid di dashboard Supabase.

Publishable key dan legacy anon key memang digunakan oleh aplikasi publik;
akses database dibatasi oleh RLS. Jangan menaruh `service_role` key, database
password, atau token rahasia apa pun di variabel `NEXT_PUBLIC_*`, source
control, atau bundle browser. Rotasi credential jika pernah terpublikasi.

## 4. Verifikasi deployment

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
5. Uji halaman `/login`, `/register`, dan `/forgot-password` menggunakan alamat
   email yang Anda miliki, termasuk konfirmasi pendaftaran dan tautan reset.
   Pastikan Supabase Custom SMTP dan variabel server `HEC_SMTP_*` sudah diatur
   untuk menguji seluruh email. Pemberitahuan login dibatasi satu email per
   akun setiap satu menit untuk mencegah penyalahgunaan. Jika pengiriman
   pemberitahuan login gagal, sesi tetap aktif dan pengguna diberi tautan
   untuk melanjutkan; periksa log route di Vercel untuk mendiagnosis SMTP.
6. Setelah mengaktifkan setiap provider OAuth, uji tombolnya satu per satu.
   Login yang berhasil mengirim pemberitahuan ke email akun terverifikasi.
   Proxy Next.js memverifikasi sesi dan mengarahkan permintaan tanpa sesi dari
   `/dashboard` ke `/login?next=/dashboard`. Pengguna yang masuk lewat `/login`,
   `/register`, atau `/forgot-password` diarahkan ke beranda proyek utama (`/`)
   secara default dan dapat membuka `/dashboard` dari menu navbar untuk
   mengakses Journey Lab, My Class, dan pengaturan akun termasuk Autentikasi 2FA
   (aktifkan TOTP MFA di Supabase Auth Dashboard).
7. Tinjau isi `/syarat-dan-ketentuan` dan `/kebijakan-privasi` sebelum
   memublikasikannya sebagai dokumen resmi HEC.

## Development lokal

Salin `.env.local.example` menjadi `.env.local`, ganti contoh URL dan key
dengan nilai project development/staging, lalu jalankan `npm run dev`. Isi juga
variabel SMTP hanya bila pemberitahuan login email ingin diuji. Jangan
gunakan credential production lokal kecuali memang diperlukan dan dikelola
secara aman.
