// ============================================
// Prisma Seed - Data Dummy untuk ReWear.id
// Berisi 12+ produk thrift fashion
// Jalankan: npm run db:seed
// ============================================

import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Mulai seeding database ReWear.id...");

  // Hapus data lama (urutan penting karena ada relasi foreign key)
  await prisma.cartItem.deleteMany();
  await prisma.cart.deleteMany();
  await prisma.wishlistItem.deleteMany();
  await prisma.wishlist.deleteMany();
  await prisma.product.deleteMany();
  await prisma.category.deleteMany();

  console.log("🗑️  Data lama berhasil dihapus");

  // ============================================
  // Buat Kategori Produk
  // ============================================
  const categories = await Promise.all([
    prisma.category.create({ data: { name: "Kaos" } }),
    prisma.category.create({ data: { name: "Kemeja" } }),
    prisma.category.create({ data: { name: "Jaket" } }),
    prisma.category.create({ data: { name: "Celana" } }),
    prisma.category.create({ data: { name: "Dress" } }),
    prisma.category.create({ data: { name: "Outer" } }),
  ]);

  const [kaos, kemeja, jaket, celana, dress, outer] = categories;
  console.log("✅ Kategori berhasil dibuat:", categories.map((c) => c.name).join(", "));

  // ============================================
  // Buat 12 Produk Dummy Thrift
  // Menggunakan gambar dari Unsplash (gratis)
  // ============================================
  const products = await Promise.all([
    // ---- KAOS ----
    prisma.product.create({
      data: {
        name: "Kaos Vintage Band Nirvana",
        description:
          "Kaos vintage band Nirvana tahun 90-an dengan print logo ikonik. Kondisi masih sangat bagus, warna tidak pudar. Cocok untuk tampilan grunge aesthetic.",
        price: 85000,
        image:
          "https://images.unsplash.com/photo-1576566588028-4147f3842f27?w=500&h=500&fit=crop",
        size: "L",
        condition: "Sangat Baik",
        stock: 1,
        categoryId: kaos.id,
      },
    }),
    prisma.product.create({
      data: {
        name: "Kaos Polos Oversized Putih",
        description:
          "Kaos polos oversized warna putih bersih. Bahan katun tebal, nyaman dipakai sehari-hari. Bisa dipadukan dengan berbagai outfit.",
        price: 45000,
        image:
          "https://images.unsplash.com/photo-1562157873-818bc0726f68?w=500&h=500&fit=crop",
        size: "XL",
        condition: "Baik",
        stock: 2,
        categoryId: kaos.id,
      },
    }),
    prisma.product.create({
      data: {
        name: "Kaos Stripe Navy Putih",
        description:
          "Kaos bergaris navy dan putih gaya Breton classic. Cocok untuk tampilan kasual yang stylish. Bahan cotton stretch.",
        price: 55000,
        image:
          "https://images.unsplash.com/photo-1503341504253-dff4815485f1?w=500&h=500&fit=crop",
        size: "M",
        condition: "Sangat Baik",
        stock: 1,
        categoryId: kaos.id,
      },
    }),

    // ---- KEMEJA ----
    prisma.product.create({
      data: {
        name: "Kemeja Flannel Kotak Merah",
        description:
          "Kemeja flannel motif kotak warna merah dan hitam. Hangat dan trendi untuk musim dingin. Kondisi masih bagus.",
        price: 95000,
        image:
          "https://images.unsplash.com/photo-1589310243389-96a5483213a8?w=500&h=500&fit=crop",
        size: "M",
        condition: "Baik",
        stock: 1,
        categoryId: kemeja.id,
      },
    }),
    prisma.product.create({
      data: {
        name: "Kemeja Oxford Biru Muda",
        description:
          "Kemeja Oxford warna biru muda, cocok untuk tampilan smart casual. Bisa dipakai ke kampus atau acara santai.",
        price: 75000,
        image:
          "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=500&h=500&fit=crop",
        size: "L",
        condition: "Sangat Baik",
        stock: 2,
        categoryId: kemeja.id,
      },
    }),
    prisma.product.create({
      data: {
        name: "Kemeja Denim Biru",
        description:
          "Kemeja denim biru klasik dengan detail jahitan kuning. Serbaguna, bisa dipadukan dengan celana apapun.",
        price: 110000,
        image:
          "https://images.unsplash.com/photo-1565084888279-aca607ecce0c?w=500&h=500&fit=crop",
        size: "M",
        condition: "Baik",
        stock: 1,
        categoryId: kemeja.id,
      },
    }),

    // ---- JAKET ----
    prisma.product.create({
      data: {
        name: "Jaket Denim Vintage Washed",
        description:
          "Jaket denim washed look yang sangat trendy. Potongan oversized, cocok untuk gaya thrift aesthetic. Bahan tebal dan awet.",
        price: 185000,
        image:
          "https://images.unsplash.com/photo-1523205771623-e0faa4d2813d?w=500&h=500&fit=crop",
        size: "L",
        condition: "Sangat Baik",
        stock: 1,
        categoryId: jaket.id,
      },
    }),
    prisma.product.create({
      data: {
        name: "Jaket Bomber Hitam",
        description:
          "Jaket bomber warna hitam klasik dengan detail ribbed collar dan cuffs. Cocok untuk berbagai acara, terlihat elegan namun casual.",
        price: 150000,
        image:
          "https://images.unsplash.com/photo-1548126032-079a0fb0099d?w=500&h=500&fit=crop",
        size: "M",
        condition: "Baik",
        stock: 1,
        categoryId: jaket.id,
      },
    }),

    // ---- CELANA ----
    prisma.product.create({
      data: {
        name: "Celana Jeans Mom Fit",
        description:
          "Celana jeans mom fit high-waist warna biru medium. Potongan yang flattering untuk berbagai bentuk tubuh. Kondisi sangat baik.",
        price: 120000,
        image:
          "https://images.unsplash.com/photo-1542272604-787c3835535d?w=500&h=500&fit=crop",
        size: "28",
        condition: "Sangat Baik",
        stock: 1,
        categoryId: celana.id,
      },
    }),
    prisma.product.create({
      data: {
        name: "Celana Chino Cream",
        description:
          "Celana chino warna cream / krem yang serbaguna. Cocok dipadukan dengan kemeja atau kaos polos. Bahan twill yang nyaman.",
        price: 90000,
        image:
          "https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?w=500&h=500&fit=crop",
        size: "30",
        condition: "Baik",
        stock: 2,
        categoryId: celana.id,
      },
    }),

    // ---- DRESS ----
    prisma.product.create({
      data: {
        name: "Mini Dress Floral Vintage",
        description:
          "Mini dress bermotif bunga warna-warni gaya vintage 70-an. Cocok untuk tampilan feminin dan playful. Bahan rayon yang adem.",
        price: 135000,
        image:
          "https://images.unsplash.com/photo-1495385794356-15371f348c31?w=500&h=500&fit=crop",
        size: "S",
        condition: "Sangat Baik",
        stock: 1,
        categoryId: dress.id,
      },
    }),

    // ---- OUTER ----
    prisma.product.create({
      data: {
        name: "Cardigan Rajut Sage Green",
        description:
          "Cardigan rajut warna sage green (hijau sage) yang lembut. Cocok untuk layering outfit musim dingin atau di ruangan ber-AC.",
        price: 125000,
        image:
          "https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?w=500&h=500&fit=crop",
        size: "M",
        condition: "Baik",
        stock: 1,
        categoryId: outer.id,
      },
    }),
    prisma.product.create({
      data: {
        name: "Blazer Vintage Oversized",
        description:
          "Blazer vintage oversized warna krem dengan detail shoulder pad. Tampil elegan dan profesional dengan sentuhan retro.",
        price: 175000,
        image:
          "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=500&h=500&fit=crop",
        size: "L",
        condition: "Sangat Baik",
        stock: 1,
        categoryId: outer.id,
      },
    }),
  ]);

  console.log(`✅ ${products.length} produk berhasil dibuat`);

  // Buat satu Cart dan Wishlist default (ID = 1)
  // Ini digunakan sebagai "session" tanpa login
  await prisma.cart.create({ data: { id: 1 } });
  await prisma.wishlist.create({ data: { id: 1 } });

  console.log("✅ Cart dan Wishlist default berhasil dibuat");
  console.log("🎉 Seeding selesai! Database ReWear.id siap digunakan.");
}

main()
  .catch((e) => {
    console.error("❌ Error saat seeding:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
