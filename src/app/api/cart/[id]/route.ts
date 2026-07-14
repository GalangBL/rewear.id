// ============================================
// API Route: /api/cart/[id]
// PUT update quantity, DELETE hapus item dari keranjang
// ============================================

import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

// PUT - Update quantity item di keranjang
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { quantity } = body;

    if (!quantity || quantity < 1) {
      return NextResponse.json(
        { error: "Quantity harus lebih dari 0" },
        { status: 400 }
      );
    }

    const updatedItem = await prisma.cartItem.update({
      where: { id: parseInt(id) },
      data: { quantity: parseInt(quantity) },
      include: {
        product: { include: { category: true } },
      },
    });

    return NextResponse.json(updatedItem);
  } catch (error) {
    console.error("Error mengupdate quantity:", error);
    return NextResponse.json(
      { error: "Gagal mengupdate quantity" },
      { status: 500 }
    );
  }
}

// DELETE - Hapus item dari keranjang
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    await prisma.cartItem.delete({
      where: { id: parseInt(id) },
    });

    return NextResponse.json({ message: "Item berhasil dihapus dari keranjang" });
  } catch (error) {
    console.error("Error menghapus dari keranjang:", error);
    return NextResponse.json(
      { error: "Gagal menghapus item dari keranjang" },
      { status: 500 }
    );
  }
}
