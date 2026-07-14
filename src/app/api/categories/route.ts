// ============================================
// API Route: /api/categories
// GET semua kategori, POST tambah kategori baru
// ============================================

import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

// GET - Ambil semua kategori
export async function GET() {
  try {
    const categories = await prisma.category.findMany({
      orderBy: { name: "asc" },
    });
    return NextResponse.json(categories);
  } catch (error) {
    console.error("Error mengambil kategori:", error);
    return NextResponse.json(
      { error: "Gagal mengambil data kategori" },
      { status: 500 }
    );
  }
}

// POST - Tambah kategori baru (untuk admin)
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name } = body;

    if (!name) {
      return NextResponse.json(
        { error: "Nama kategori wajib diisi" },
        { status: 400 }
      );
    }

    const category = await prisma.category.create({
      data: { name },
    });

    return NextResponse.json(category, { status: 201 });
  } catch (error) {
    console.error("Error menambah kategori:", error);
    return NextResponse.json(
      { error: "Gagal menambah kategori (mungkin sudah ada)" },
      { status: 500 }
    );
  }
}
