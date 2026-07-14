// ============================================
// API Route: POST /api/payment/notification
// Webhook dari Midtrans untuk update status pembayaran
// ============================================

import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
// eslint-disable-next-line @typescript-eslint/no-require-imports
const midtransClient = require("midtrans-client");

const apiClient = new midtransClient.CoreApi({
  isProduction: process.env.MIDTRANS_IS_PRODUCTION === "true",
  serverKey: process.env.MIDTRANS_SERVER_KEY,
  clientKey: process.env.MIDTRANS_CLIENT_KEY,
});

const CART_ID = 1;

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Verifikasi notifikasi dari Midtrans
    const statusResponse = await apiClient.transaction.notification(body);

    const { order_id, transaction_status, fraud_status } = statusResponse;

    // Tentukan status pembayaran
    let paymentStatus = "unpaid";
    let orderStatus = "pending";

    if (transaction_status === "capture") {
      if (fraud_status === "accept") {
        paymentStatus = "paid";
        orderStatus = "diproses";
      }
    } else if (transaction_status === "settlement") {
      paymentStatus = "paid";
      orderStatus = "diproses";
    } else if (
      transaction_status === "cancel" ||
      transaction_status === "deny" ||
      transaction_status === "expire"
    ) {
      paymentStatus = "failed";
      orderStatus = "cancelled";
    } else if (transaction_status === "pending") {
      paymentStatus = "pending";
    }

    // Update status order di database
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const order = await (prisma.order.findFirst as any)({
      where: { midtransOrderId: order_id },
    });

    if (order) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      await (prisma.order.update as any)({
        where: { id: order.id },
        data: { paymentStatus, status: orderStatus },
      });

      // Kalau pembayaran berhasil, kosongkan keranjang
      if (paymentStatus === "paid") {
        await prisma.cartItem.deleteMany({
          where: { cartId: CART_ID },
        });
      }
    }

    return NextResponse.json({ status: "OK" });
  } catch (error) {
    console.error("Error notification:", error);
    return NextResponse.json({ error: "Error" }, { status: 500 });
  }
}
