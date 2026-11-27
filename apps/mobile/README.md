# Aruna Mobile

Aplikasi mobile Aruna dengan alur awal **Masuk → Produk**. Katalog mengambil data dari API Aruna yang sama dengan web.

## Menjalankan di perangkat

1. Gunakan Node.js **22.13 atau lebih baru** (persyaratan Expo SDK 57).
2. Salin `.env.example` menjadi `.env` dan isi alamat API yang dapat dijangkau perangkat. Contoh jika ponsel dan komputer berada pada Wi-Fi yang sama:

   ```env
   EXPO_PUBLIC_API_URL=http://192.168.1.20:4000/api
   ```

   Ganti alamat IP dengan IP komputer yang menjalankan API. `localhost` hanya merujuk ke perangkat itu sendiri ketika aplikasi berjalan di ponsel.
3. Jalankan dari folder ini:

   ```bash
   npm install
   npx expo start
   ```

4. Buka QR code dengan Expo Go atau tekan `a` untuk Android emulator. Untuk emulator Android lokal, alamat API biasanya `http://10.0.2.2:4000/api`.

Login memanggil `POST /auth/user/login`. Token dan profil disimpan memakai SecureStore. Daftar produk memanggil `GET /products` dengan bearer token dan `tenant_id` atau `unit_uuid` sesuai konteks pengguna. Untuk akun company, unit usaha dipilih di bagian atas halaman Produk.

## Catatan API

- Set `EXPO_PUBLIC_API_URL` ke base URL backend yang berakhiran `/api`.
- Backend perlu dapat diakses dari jaringan perangkat, dan konfigurasi CORS/network backend perlu mengizinkan origin aplikasi bila diperlukan.
- App Store / Play Store membutuhkan konfigurasi identitas aplikasi, ikon/branding final, kebijakan privasi, dan build rilis melalui EAS setelah alur MVP ini siap.
