// ============================================
// API Route: /api/wishlist/[id]
// DELETE hapus item dari wishlist
// ============================================

import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

// DELETE - Hapus item dari wishlist berdasarkan wishlistItem ID
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    await prisma.wishlistItem.delete({
      where: { id: parseInt(id) },
    });

    return NextResponse.json({ message: "Item berhasil dihapus dari wishlist" });
  } catch (error) {
    console.error("Error menghapus dari wishlist:", error);
    return NextResponse.json(
      { error: "Gagal menghapus item dari wishlist" },
      { status: 500 }
    );
  }
}
