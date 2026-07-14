// ============================================
// API Route: /api/wishlist
// GET semua item wishlist, POST tambah item
// ============================================

import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

// ID wishlist default (karena tidak ada sistem login)
const WISHLIST_ID = 1;

// GET - Ambil semua item dalam wishlist
export async function GET() {
  try {
    // Pastikan wishlist dengan ID 1 ada
    await ensureWishlistExists();

    const wishlistItems = await prisma.wishlistItem.findMany({
      where: { wishlistId: WISHLIST_ID },
      include: {
        product: {
          include: { category: true },
        },
      },
    });

    return NextResponse.json(wishlistItems);
  } catch (error) {
    console.error("Error mengambil wishlist:", error);
    return NextResponse.json(
      { error: "Gagal mengambil data wishlist" },
      { status: 500 }
    );
  }
}

// POST - Tambah produk ke wishlist
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { productId } = body;

    if (!productId) {
      return NextResponse.json(
        { error: "productId wajib diisi" },
        { status: 400 }
      );
    }

    // Pastikan wishlist ada
    await ensureWishlistExists();

    // Cek apakah produk sudah ada di wishlist
    const existing = await prisma.wishlistItem.findUnique({
      where: {
        wishlistId_productId: {
          wishlistId: WISHLIST_ID,
          productId: parseInt(productId),
        },
      },
    });

    if (existing) {
      return NextResponse.json(
        { error: "Produk sudah ada di wishlist" },
        { status: 400 }
      );
    }

    // Tambah ke wishlist
    const wishlistItem = await prisma.wishlistItem.create({
      data: {
        wishlistId: WISHLIST_ID,
        productId: parseInt(productId),
      },
      include: {
        product: {
          include: { category: true },
        },
      },
    });

    return NextResponse.json(wishlistItem, { status: 201 });
  } catch (error) {
    console.error("Error menambah ke wishlist:", error);
    return NextResponse.json(
      { error: "Gagal menambah ke wishlist" },
      { status: 500 }
    );
  }
}

// Helper: Pastikan wishlist dengan ID 1 ada di database
async function ensureWishlistExists() {
  const wishlist = await prisma.wishlist.findUnique({
    where: { id: WISHLIST_ID },
  });
  if (!wishlist) {
    await prisma.wishlist.create({ data: { id: WISHLIST_ID } });
  }
}
