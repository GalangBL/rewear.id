"use client";

// ============================================
// ProductCard Component - Kartu produk thrift
// Digunakan di halaman home dan daftar produk
// ============================================

import Image from "next/image";
import Link from "next/link";
import { Heart, ShoppingCart, Tag } from "lucide-react";
import { ProductWithCategory } from "@/types";

// Props yang diterima oleh ProductCard
interface ProductCardProps {
  product: ProductWithCategory;
  onAddToCart?: (productId: number) => void;
  onAddToWishlist?: (productId: number) => void;
  isInWishlist?: boolean;
}

// Format harga ke format Rupiah
function formatHarga(harga: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(harga);
}

// Warna badge berdasarkan kondisi produk
function getConditionColor(condition: string): string {
  switch (condition) {
    case "Baru":
      return "bg-green-100 text-green-700";
    case "Sangat Baik":
      return "bg-blue-100 text-blue-700";
    case "Baik":
      return "bg-yellow-100 text-yellow-700";
    case "Cukup":
      return "bg-orange-100 text-orange-700";
    default:
      return "bg-gray-100 text-gray-700";
  }
}

export default function ProductCard({
  product,
  onAddToCart,
  onAddToWishlist,
  isInWishlist = false,
}: ProductCardProps) {
  return (
    <div className="bg-white rounded-2xl shadow-sm hover:shadow-md border border-gray-100 overflow-hidden group">
      {/* Gambar Produk */}
      <div className="relative aspect-square overflow-hidden bg-gray-50">
        <Image
          src={product.image}
          alt={product.name}
          fill
          className="object-cover group-hover:scale-105 transition-transform duration-300"
          sizes="(max-width: 768px) 50vw, (max-width: 1200px) 33vw, 25vw"
        />

        {/* Badge kondisi */}
        <span
          className={`absolute top-2 left-2 text-xs font-medium px-2 py-1 rounded-full ${getConditionColor(
            product.condition
          )}`}
        >
          {product.condition}
        </span>

        {/* Tombol Wishlist (overlay) */}
        <button
          onClick={() => onAddToWishlist?.(product.id)}
          className={`absolute top-2 right-2 p-2 rounded-full shadow-sm transition-all ${
            isInWishlist
              ? "bg-red-500 text-white"
              : "bg-white text-gray-400 hover:text-red-500 hover:bg-red-50 opacity-0 group-hover:opacity-100"
          }`}
          aria-label={isInWishlist ? "Hapus dari wishlist" : "Tambah ke wishlist"}
        >
          <Heart className="w-4 h-4" fill={isInWishlist ? "currentColor" : "none"} />
        </button>
      </div>

      {/* Informasi Produk */}
      <div className="p-4">
        {/* Kategori */}
        <div className="flex items-center gap-1 mb-1">
          <Tag className="w-3 h-3 text-green-500" />
          <span className="text-xs text-green-600 font-medium">
            {product.category.name}
          </span>
          <span className="text-xs text-gray-400 ml-auto">Ukuran {product.size}</span>
        </div>

        {/* Nama Produk */}
        <Link href={`/produk/${product.id}`}>
          <h3 className="font-semibold text-gray-900 text-sm leading-tight mb-1 line-clamp-2 hover:text-green-700">
            {product.name}
          </h3>
        </Link>

        {/* Harga */}
        <p className="text-green-600 font-bold text-base mb-3">
          {formatHarga(product.price)}
        </p>

        {/* Tombol Tambah ke Keranjang */}
        <button
          onClick={() => onAddToCart?.(product.id)}
          disabled={product.stock === 0}
          className="w-full flex items-center justify-center gap-2 bg-green-500 hover:bg-green-600 disabled:bg-gray-200 disabled:cursor-not-allowed text-white disabled:text-gray-400 text-sm font-medium py-2 px-4 rounded-xl transition-colors"
        >
          <ShoppingCart className="w-4 h-4" />
          {product.stock === 0 ? "Habis" : "Tambah ke Keranjang"}
        </button>
      </div>
    </div>
  );
}
