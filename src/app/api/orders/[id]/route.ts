// ============================================
// API Route: PUT /api/orders/[id]
// Update status pesanan (untuk admin)
// ============================================

import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { status } = body;

    const validStatus = ["pending", "diproses", "dikirim", "selesai"];
    if (!validStatus.includes(status)) {
      return NextResponse.json(
        { error: "Status tidak valid" },
        { status: 400 }
      );
    }

    const order = await prisma.order.update({
      where: { id: parseInt(id) },
      data: { status },
    });

    return NextResponse.json(order);
  } catch (error) {
    console.error("Error update status:", error);
    return NextResponse.json(
      { error: "Gagal update status pesanan" },
      { status: 500 }
    );
  }
}
