// ============================================
// API Route: /api/products/[id]
// GET, PUT, DELETE untuk produk berdasarkan ID
// ============================================

import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

// GET - Ambil detail produk berdasarkan ID
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const product = await prisma.product.findUnique({
      where: { id: parseInt(id) },
      include: { category: true },
    });

    if (!product) {
      return NextResponse.json(
        { error: "Produk tidak ditemukan" },
        { status: 404 }
      );
    }

    return NextResponse.json(product);
  } catch (error) {
    console.error("Error mengambil detail produk:", error);
    return NextResponse.json(
      { error: "Gagal mengambil detail produk" },
      { status: 500 }
    );
  }
}

// PUT - Update produk berdasarkan ID (untuk admin)
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { name, description, price, image, size, condition, stock, categoryId } = body;

    // Cek apakah produk ada
    const existingProduct = await prisma.product.findUnique({
      where: { id: parseInt(id) },
    });

    if (!existingProduct) {
      return NextResponse.json(
        { error: "Produk tidak ditemukan" },
        { status: 404 }
      );
    }

    // Update produk
    const updatedProduct = await prisma.product.update({
      where: { id: parseInt(id) },
      data: {
        name,
        description,
        price: parseFloat(price),
        image,
        size,
        condition,
        stock: parseInt(stock),
        categoryId: parseInt(categoryId),
      },
      include: { category: true },
    });

    return NextResponse.json(updatedProduct);
  } catch (error) {
    console.error("Error mengupdate produk:", error);
    return NextResponse.json(
      { error: "Gagal mengupdate produk" },
      { status: 500 }
    );
  }
}

// DELETE - Hapus produk berdasarkan ID (untuk admin)
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    // Hapus relasi cartItem dan wishlistItem terlebih dahulu
    await prisma.cartItem.deleteMany({
      where: { productId: parseInt(id) },
    });
    await prisma.wishlistItem.deleteMany({
      where: { productId: parseInt(id) },
    });

    // Hapus produk
    await prisma.product.delete({
      where: { id: parseInt(id) },
    });

    return NextResponse.json({ message: "Produk berhasil dihapus" });
  } catch (error) {
    console.error("Error menghapus produk:", error);
    return NextResponse.json(
      { error: "Gagal menghapus produk" },
      { status: 500 }
    );
  }
}
