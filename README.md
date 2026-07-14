# ReWear.id 👕♻️

**Platform Thrift Fashion untuk Mahasiswa dan Generasi Muda**

ReWear.id adalah website e-commerce thrift fashion yang menjual pakaian pre-loved berkualitas dengan harga terjangkau dan ramah lingkungan.

---

## 🚀 Cara Menjalankan Project

### Cara Cepat (Otomatis) ⚡
Cukup **double-click** file `setup.bat` — semua langkah dijalankan otomatis!

```
setup.bat        ← Jalankan pertama kali (install + setup database)
jalankan.bat     ← Jalankan setiap mau buka website
reset-db.bat     ← Reset database ke data awal
```

### Cara Manual (Terminal)

**1. Pastikan Node.js sudah terinstall**
Download dari: https://nodejs.org (versi 18 atau lebih baru)

**2. Masuk ke folder project**
```bash
cd rewear-id
```

**3. Jalankan semua setup sekaligus:**
```bash
npm install && npx prisma migrate dev --name init && npx prisma db seed && npm run dev
```

Atau satu per satu:
```bash
npm install
npx prisma migrate dev --name init
npx prisma db seed
npm run dev
```

**4. Buka browser**
```
http://localhost:3000
```

---

## 📁 Struktur Project

```
rewear-id/
├── prisma/
│   ├── schema.prisma      # Schema database SQLite
│   ├── seed.ts            # Data dummy 12 produk
│   └── dev.db             # File database (auto-generated)
├── src/
│   ├── app/
│   │   ├── api/           # API Routes (Next.js)
│   │   │   ├── products/  # CRUD produk
│   │   │   ├── categories/# CRUD kategori
│   │   │   ├── cart/      # Keranjang belanja
│   │   │   └── wishlist/  # Wishlist
│   │   ├── produk/        # Halaman daftar & detail produk
│   │   ├── wishlist/      # Halaman wishlist
│   │   ├── keranjang/     # Halaman keranjang
│   │   ├── admin/         # Dashboard admin
│   │   ├── layout.tsx     # Root layout
│   │   ├── page.tsx       # Halaman home
│   │   └── globals.css    # Global styles
│   ├── components/
│   │   ├── Navbar.tsx     # Navigasi responsif
│   │   ├── Footer.tsx     # Footer
│   │   ├── ProductCard.tsx# Kartu produk
│   │   └── Toast.tsx      # Notifikasi popup
│   ├── lib/
│   │   └── prisma.ts      # Prisma client singleton
│   └── types/
│       └── index.ts       # TypeScript types
├── .env                   # Environment variables
├── next.config.ts         # Konfigurasi Next.js
├── tailwind.config.ts     # Konfigurasi Tailwind CSS
└── package.json
```

---

## ✨ Fitur

| Fitur | Status |
|-------|--------|
| Home Page dengan Hero Section | ✅ |
| Kategori Produk | ✅ |
| Daftar Produk | ✅ |
| Search Produk | ✅ |
| Filter Kategori | ✅ |
| Detail Produk | ✅ |
| Wishlist (simpan & hapus) | ✅ |
| Keranjang Belanja (tambah, hapus, ubah qty) | ✅ |
| Hitung Total Otomatis | ✅ |
| Dashboard Admin | ✅ |
| Tambah / Edit / Hapus Produk | ✅ |
| Kelola Kategori | ✅ |

---

## 🛠 Tech Stack

- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Database**: SQLite (via Prisma ORM)
- **Icons**: Lucide React

---

## 🎨 Desain

- Warna dominan: **Hijau pastel**, putih, dan hitam
- Modern dan responsif (mobile-friendly)
- Card produk dengan hover effects

---

## 📌 Catatan

- Tidak memerlukan MySQL atau XAMPP (menggunakan SQLite)
- Tidak ada sistem login/register
- Tidak ada pembayaran online
- Cart & Wishlist menggunakan ID default (1)
