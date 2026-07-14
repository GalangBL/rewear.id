// ============================================
// API Route: GET /api/orders
// Ambil semua pesanan (untuk admin)
// ============================================

import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET() {
  try {
    const orders = await prisma.order.findMany({
      orderBy: { createdAt: "desc" },
    });

    // Parse itemsJson ke object
    const ordersWithItems = orders.map((order) => ({
      ...order,
      items: JSON.parse(order.itemsJson),
    }));

    return NextResponse.json(ordersWithItems);
  } catch (error) {
    console.error("Error mengambil pesanan:", error);
    return NextResponse.json(
      { error: "Gagal mengambil data pesanan" },
      { status: 500 }
    );
  }
}
