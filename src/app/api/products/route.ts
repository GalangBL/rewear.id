// ============================================
// API Route: GET /api/products
// Mengambil semua produk dengan filter dan search
// ============================================

import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

// GET - Ambil semua produk (dengan optional search & filter kategori)
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    
    // Parameter query untuk search dan filter
    const search = searchParams.get("search") || "";
    const categoryId = searchParams.get("categoryId");

    // Bangun kondisi where untuk Prisma
    const whereCondition: {
      AND?: Array<{
        name?: { contains: string };
        categoryId?: number;
      }>;
    } = {};

    const conditions = [];

    // Filter berdasarkan nama produk (case-insensitive)
    if (search) {
      conditions.push({
        name: { contains: search },
      });
    }

    // Filter berdasarkan kategori
    if (categoryId) {
      conditions.push({
        categoryId: parseInt(categoryId),
      });
    }

    if (conditions.length > 0) {
      whereCondition.AND = conditions;
    }

    // Query database dengan relasi kategori
    const products = await prisma.product.findMany({
      where: whereCondition,
      include: {
        category: true,
      },
      orderBy: {
        createdAt: "desc", // Produk terbaru tampil di atas
      },
    });

    return NextResponse.json(products);
  } catch (error) {
    console.error("Error mengambil produk:", error);
    return NextResponse.json(
      { error: "Gagal mengambil data produk" },
      { status: 500 }
    );
  }
}

// POST - Tambah produk baru (untuk admin)
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, description, price, image, size, condition, stock, categoryId } = body;

    // Validasi input wajib
    if (!name || !description || !price || !image || !size || !condition || !categoryId) {
      return NextResponse.json(
        { error: "Semua field wajib diisi" },
        { status: 400 }
      );
    }

    // Buat produk baru di database
    const product = await prisma.product.create({
      data: {
        name,
        description,
        price: parseFloat(price),
        image,
        size,
        condition,
        stock: parseInt(stock) || 1,
        categoryId: parseInt(categoryId),
      },
      include: {
        category: true,
      },
    });

    return NextResponse.json(product, { status: 201 });
  } catch (error) {
    console.error("Error menambah produk:", error);
    return NextResponse.json(
      { error: "Gagal menambah produk" },
      { status: 500 }
    );
  }
}
