// ============================================
// Prisma Client - Singleton Pattern
// Mencegah multiple instance di development mode
// ============================================

import { PrismaClient } from "@prisma/client";

// Deklarasi global untuk menyimpan instance Prisma
declare global {
  // eslint-disable-next-line no-var
  var prisma: PrismaClient | undefined;
}

// Gunakan instance yang sudah ada (jika ada) atau buat yang baru
const prisma = global.prisma || new PrismaClient();

// Di development, simpan instance ke global agar tidak dibuat ulang
// setiap kali ada hot reload
if (process.env.NODE_ENV !== "production") {
  global.prisma = prisma;
}

export default prisma;
