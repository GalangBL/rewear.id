// ============================================
// API Route: POST /api/payment/create-token
// Buat Snap token Midtrans untuk pembayaran
// ============================================

import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
// eslint-disable-next-line @typescript-eslint/no-require-imports
const midtransClient = require("midtrans-client");

const snap = new midtransClient.Snap({
  isProduction: process.env.MIDTRANS_IS_PRODUCTION === "true",
  serverKey: process.env.MIDTRANS_SERVER_KEY,
  clientKey: process.env.MIDTRANS_CLIENT_KEY,
});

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
        { status: 400 },
      );
    }

    // Generate nomor pesanan unik
    const now = new Date();
    const tglStr =
      now.getFullYear().toString() +
      String(now.getMonth() + 1).padStart(2, "0") +
      String(now.getDate()).padStart(2, "0");
    const random = Math.floor(1000 + Math.random() * 9000);
    const nomorPesanan = `RW-${tglStr}-${random}`;

    // Simpan order ke DB dengan status pending/unpaid
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const order = await (prisma.order.create as any)({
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
        paymentStatus: "unpaid",
        midtransOrderId: nomorPesanan,
        itemsJson: JSON.stringify(items),
      },
    });

    // Buat parameter untuk Midtrans Snap
    const parameter = {
      transaction_details: {
        order_id: nomorPesanan,
        gross_amount: Math.round(totalHarga),
      },
      customer_details: {
        first_name: nama,
        phone: telepon,
        shipping_address: {
          first_name: nama,
          phone: telepon,
          address: alamat,
          city: kota,
          postal_code: kodePos,
        },
      },
      item_details: [
        ...items.map(
          (item: { productName: string; price: number; quantity: number }) => ({
            id: item.productName,
            name: item.productName.substring(0, 50),
            price: Math.round(item.price),
            quantity: item.quantity,
          }),
        ),
        ...(ongkir > 0
          ? [
              {
                id: "ONGKIR",
                name: `Ongkir ${metodePengiriman}`,
                price: Math.round(ongkir),
                quantity: 1,
              },
            ]
          : []),
      ],
    };

    // Buat Snap token dari Midtrans
    const snapResponse = await snap.createTransaction(parameter);

    return NextResponse.json({
      snapToken: snapResponse.token,
      nomorPesanan,
      orderId: order.id,
    });
  } catch (error) {
    console.error("Error create payment token:", error);
    // Tampilkan detail error dari Midtrans
    const errMsg =
      error instanceof Error
        ? error.message
        : typeof error === "object" && error !== null
          ? JSON.stringify(error)
          : "Unknown error";
    return NextResponse.json(
      { error: `Gagal membuat token pembayaran: ${errMsg}` },
      { status: 500 },
    );
  }
}
