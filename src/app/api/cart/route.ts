// ============================================
// API Route: /api/cart
// GET isi keranjang, POST tambah item ke keranjang
// ============================================

import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

// ID cart default (karena tidak ada sistem login)
const CART_ID = 1;

// GET - Ambil semua item dalam keranjang
export async function GET() {
  try {
    // Pastikan cart dengan ID 1 ada
    await ensureCartExists();

    const cartItems = await prisma.cartItem.findMany({
      where: { cartId: CART_ID },
      include: {
        product: {
          include: { category: true },
        },
      },
    });

    // Hitung total harga
    const totalPrice = cartItems.reduce(
      (sum, item) => sum + item.product.price * item.quantity,
      0
    );

    return NextResponse.json({ items: cartItems, totalPrice });
  } catch (error) {
    console.error("Error mengambil keranjang:", error);
    return NextResponse.json(
      { error: "Gagal mengambil data keranjang" },
      { status: 500 }
    );
  }
}

// POST - Tambah produk ke keranjang
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { productId, quantity = 1 } = body;

    if (!productId) {
      return NextResponse.json(
        { error: "productId wajib diisi" },
        { status: 400 }
      );
    }

    // Pastikan cart ada
    await ensureCartExists();

    // Cek apakah produk sudah ada di keranjang
    const existingItem = await prisma.cartItem.findUnique({
      where: {
        cartId_productId: {
          cartId: CART_ID,
          productId: parseInt(productId),
        },
      },
    });

    if (existingItem) {
      // Jika sudah ada, tambah quantity
      const updatedItem = await prisma.cartItem.update({
        where: { id: existingItem.id },
        data: { quantity: existingItem.quantity + parseInt(quantity) },
        include: {
          product: { include: { category: true } },
        },
      });
      return NextResponse.json(updatedItem);
    }

    // Jika belum ada, tambah item baru
    const cartItem = await prisma.cartItem.create({
      data: {
        cartId: CART_ID,
        productId: parseInt(productId),
        quantity: parseInt(quantity),
      },
      include: {
        product: { include: { category: true } },
      },
    });

    return NextResponse.json(cartItem, { status: 201 });
  } catch (error) {
    console.error("Error menambah ke keranjang:", error);
    return NextResponse.json(
      { error: "Gagal menambah ke keranjang" },
      { status: 500 }
    );
  }
}

// Helper: Pastikan cart dengan ID 1 ada di database
async function ensureCartExists() {
  const cart = await prisma.cart.findUnique({ where: { id: CART_ID } });
  if (!cart) {
    await prisma.cart.create({ data: { id: CART_ID } });
  }
}
