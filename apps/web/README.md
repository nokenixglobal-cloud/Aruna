Aruna Multi-Tenant Dashboard

Sistem manajemen perusahaan modern berbasis Next.js App Router yang dirancang untuk mengelola banyak tenant, banyak unit usaha, banyak user, serta multi-role (admin, super-admin, user umum).

Dashboard ini dikembangkan untuk kebutuhan:

Manajemen Perusahaan / Identitas

Struktur Unit Usaha

Pengelolaan Bidang Usaha

Akses Dashboard sesuai Role & Unit

Manajemen Aplikasi internal Aruna

🚀 Teknologi Utama

Project ini dibangun menggunakan:

Next.js 14+ (App Router)

React 18

TypeScript

TailwindCSS

Lucide Icons

API Service berbasis NestJS

Authentication via Cookie-based Session

📦 Struktur Utama Project
apps/web/
│
├── app/
│   ├── admin/
│   ├── admin-login/
│   ├── dashboard/
│   ├── company-profile/
│   ├── user/
│   └── api/ (route handlers)
│
├── components/
│   ├── common/
│   ├── guard/
│   ├── theme/
│   └── layout components
│
├── public/
│   ├── logo-app.png
│   └── assets lainnya
│
└── lib/

🔐 Fitur Akses & Role

Sistem memiliki pembagian role dan dashboard sesuai level:

Role	Akses
Super Admin	Semua menu admin & pengaturan perusahaan
Admin	Manajemen tenant & user sesuai izin
User Biasa	Akses dashboard unit usaha miliknya

Semua akses dikontrol memakai middleware API + guard di Frontend.

🧩 Fitur Utama
✔ Multi-Tenant

Setiap perusahaan memiliki:

Identitas

Struktur Unit Usaha

Logo & Branding

Bidang Usaha

✔ Multi-User

User dapat tergabung ke:

1 perusahaan atau lebih

1 unit usaha atau lebih

✔ Multi-Unit

Setiap unit usaha memiliki dashboard berbeda sesuai bidang usaha.

✔ Company Profile Module

Fitur untuk:

Edit identitas perusahaan

Upload logo

Kelola informasi sosial media

Kelola deskripsi

✔ Dashboard Dinamis

Menu sidebar dan halaman otomatis sesuai role + unit usaha yang dimiliki.

🛠 Menjalankan Aplikasi (Development)
npm install
npm run dev


Aplikasi berjalan di:

http://localhost:3000

🏗 Build & Production
npm run build
npm start

🤝 Kontribusi

Project ini merupakan bagian dari sistem internal Aruna.
Kontribusi dapat dilakukan dengan:

Menambahkan modul baru

Menambah UI/UX halaman

Memperbaiki bug

Mengoptimalkan struktur data

📄 Lisensi

Hak cipta sepenuhnya milik Aruna Nokenix Global.
Penggunaan kode di luar internal perusahaan tidak diizinkan.