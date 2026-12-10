# Legends of Learning Auth

Aplikasi autentikasi berbasis Next.js 16, Supabase, dan Cloudflare Turnstile. Proyek ini dapat dijalankan secara lokal atau dideploy sebagai aplikasi Next.js di Vercel.

## Persiapan lokal

1. Gunakan Node.js versi 20.9 atau yang lebih baru.
2. Pasang dependency:

   ```bash
   npm ci
   ```

3. Salin `.env.example` menjadi `.env.local`, lalu isi URL dan anon key dari proyek Supabase serta site key Cloudflare Turnstile.
4. Jalankan aplikasi:

   ```bash
   npm run dev
   ```

Buka [http://localhost:3000](http://localhost:3000). Halaman utama akan mengarahkan pengguna ke halaman login. Setelah login berhasil, pengguna diarahkan ke `https://legend-of-learning-duplicate.vercel.app/`; parameter `redirect_to` dapat menentukan tujuan lain.

## Konfigurasi layanan

- **Supabase Auth:** atur Site URL ke URL aplikasi dan tambahkan URL callback `/auth/callback` ke daftar Redirect URLs. Untuk OAuth Google, aktifkan providernya di Supabase dan gunakan callback URL Supabase yang ditampilkan pada pengaturan provider sebagai Authorized redirect URI di Google Cloud.
- **Database Supabase:** halaman profil menggunakan tabel `profiles` dengan kolom yang dibaca/diperbarui oleh aplikasi. Siapkan tabel, kebijakan Row Level Security (RLS), serta proses pembuatan profil setelah registrasi pada proyek Supabase.
- **Cloudflare Turnstile:** buat widget untuk domain yang digunakan, lalu gunakan site key publiknya sebagai `NEXT_PUBLIC_TURNSTILE_SITE_KEY`. Pastikan integrasi CAPTCHA juga diaktifkan dan dikonfigurasi pada Supabase Auth.

Jangan pernah memasukkan Supabase service-role key atau secret Turnstile ke variabel `NEXT_PUBLIC_*` atau ke Git. Aplikasi hanya memerlukan anon key Supabase di browser.

## Deploy ke Vercel

1. Import repository ini ke Vercel sebagai proyek Next.js. Root Directory adalah folder repository; biarkan build command terdeteksi otomatis (`npm run build`).
2. Tambahkan tiga variabel dari `.env.example` pada **Project Settings → Environment Variables**. Masukkan nilai yang sesuai untuk Production, Preview, dan Development.
3. Deploy. Setelah domain Vercel tersedia, tambahkan domain tersebut ke pengaturan URL Supabase, Redirect URLs, konfigurasi provider OAuth, dan daftar hostname widget Turnstile.
4. Uji login email/password, OTP, Google OAuth, dan pembaruan profil pada deployment.

Tidak diperlukan `vercel.json` khusus. Nilai environment yang baru diubah memerlukan deployment ulang.

## Pemeriksaan

```bash
npm run lint
npm run build
```
