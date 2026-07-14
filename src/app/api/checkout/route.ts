// ============================================
// API Route: POST /api/checkout
// Proses pesanan dari keranjang belanja
// ============================================

import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

// ID cart default
const CART_ID = 1;

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      nama,
      telepon,
      alamat,
      kota,
      kodePos,
      catatan,
      metodePengiriman,
      items,
      totalHarga,
      ongkir,
    } = body;

    // Validasi field wajib
    if (!nama || !telepon || !alamat || !kota || !kodePos) {
      return NextResponse.json(
        { error: "Semua field wajib diisi" },
        { status: 400 }
      );
    }

    // Generate nomor pesanan unik: RW-YYYYMMDD-XXXX
    const now = new Date();
    const tglStr =
      now.getFullYear().toString() +
      String(now.getMonth() + 1).padStart(2, "0") +
      String(now.getDate()).padStart(2, "0");
    const random = Math.floor(1000 + Math.random() * 9000); // 4 digit random
    const nomorPesanan = `RW-${tglStr}-${random}`;

    // Simpan pesanan ke database
    await prisma.order.create({
      data: {
        nomorPesanan,
        nama,
        telepon,
        alamat,
        kota,
        kodePos,
        catatan: catatan || "",
        metodePengiriman,
        totalHarga,
        ongkir,
        status: "pending",
        // Simpan detail item sebagai JSON string
        itemsJson: JSON.stringify(items),
      },
    });

    // Kosongkan keranjang setelah checkout berhasil
    await prisma.cartItem.deleteMany({
      where: { cartId: CART_ID },
    });

    return NextResponse.json(
      { message: "Pesanan berhasil dibuat", nomorPesanan },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error checkout:", error);
    return NextResponse.json(
      { error: "Gagal memproses pesanan" },
      { status: 500 }
    );
  }
}
