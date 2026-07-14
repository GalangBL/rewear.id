// ============================================
// API Route: /api/categories/[id]
// DELETE kategori berdasarkan ID
// ============================================

import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

// DELETE - Hapus kategori (untuk admin)
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    // Cek apakah ada produk yang menggunakan kategori ini
    const productCount = await prisma.product.count({
      where: { categoryId: parseInt(id) },
    });

    if (productCount > 0) {
      return NextResponse.json(
        {
          error: `Tidak bisa menghapus kategori karena masih digunakan oleh ${productCount} produk`,
        },
        { status: 400 }
      );
    }

    await prisma.category.delete({
      where: { id: parseInt(id) },
    });

    return NextResponse.json({ message: "Kategori berhasil dihapus" });
  } catch (error) {
    console.error("Error menghapus kategori:", error);
    return NextResponse.json(
      { error: "Gagal menghapus kategori" },
      { status: 500 }
    );
  }
}
