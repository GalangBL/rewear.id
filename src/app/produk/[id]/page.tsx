"use client";

// ============================================
// Halaman Detail Produk
// Menampilkan info lengkap satu produk
// ============================================

import { useState, useEffect, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  ShoppingCart,
  Heart,
  Tag,
  Package,
  CheckCircle,
} from "lucide-react";
import Toast from "@/components/Toast";
import { ProductWithCategory } from "@/types";

// Format harga ke Rupiah
function formatHarga(harga: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(harga);
}

// Warna badge kondisi
function getConditionColor(condition: string): string {
  switch (condition) {
    case "Baru": return "bg-green-100 text-green-700 border-green-200";
    case "Sangat Baik": return "bg-blue-100 text-blue-700 border-blue-200";
    case "Baik": return "bg-yellow-100 text-yellow-700 border-yellow-200";
    case "Cukup": return "bg-orange-100 text-orange-700 border-orange-200";
    default: return "bg-gray-100 text-gray-700 border-gray-200";
  }
}

export default function DetailProdukPage() {
  const params = useParams();
  const router = useRouter();
  const productId = params.id as string;

  const [product, setProduct] = useState<ProductWithCategory | null>(null);
  const [isInWishlist, setIsInWishlist] = useState(false);
  const [wishlistItemId, setWishlistItemId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [toast, setToast] = useState<{
    message: string;
    type: "success" | "error";
  } | null>(null);

  const showToast = useCallback((message: string, type: "success" | "error") => {
    setToast({ message, type });
  }, []);

  // Ambil data produk dan status wishlist
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [productRes, wishlistRes] = await Promise.all([
          fetch(`/api/products/${productId}`),
          fetch("/api/wishlist"),
        ]);

        if (!productRes.ok) {
          router.push("/produk");
          return;
        }

        const productData = await productRes.json();
        const wishlistData = await wishlistRes.json();

        setProduct(productData);

        // Cek apakah produk ini ada di wishlist
        const wishlistItem = wishlistData.find(
          (item: { productId: number; id: number }) =>
            item.productId === parseInt(productId)
        );
        if (wishlistItem) {
          setIsInWishlist(true);
          setWishlistItemId(wishlistItem.id);
        }
      } catch (error) {
        console.error("Error:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [productId, router]);

  // Tambah ke keranjang
  const handleAddToCart = async () => {
    try {
      const res = await fetch("/api/cart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId: parseInt(productId), quantity }),
      });

      if (res.ok) {
        showToast(`${product?.name} ditambahkan ke keranjang!`, "success");
      } else {
        const data = await res.json();
        showToast(data.error || "Gagal menambahkan ke keranjang", "error");
      }
    } catch {
      showToast("Terjadi kesalahan", "error");
    }
  };

  // Toggle wishlist
  const handleToggleWishlist = async () => {
    if (isInWishlist && wishlistItemId) {
      try {
        await fetch(`/api/wishlist/${wishlistItemId}`, { method: "DELETE" });
        setIsInWishlist(false);
        setWishlistItemId(null);
        showToast("Dihapus dari wishlist", "success");
      } catch {
        showToast("Gagal menghapus dari wishlist", "error");
      }
    } else {
      try {
        const res = await fetch("/api/wishlist", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ productId: parseInt(productId) }),
        });

        if (res.ok) {
          const data = await res.json();
          setIsInWishlist(true);
          setWishlistItemId(data.id);
          showToast("Ditambahkan ke wishlist!", "success");
        }
      } catch {
        showToast("Terjadi kesalahan", "error");
      }
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-5xl mx-auto px-4">
          <div className="bg-white rounded-2xl p-6 md:p-8">
            <div className="grid md:grid-cols-2 gap-8">
              <div className="aspect-square bg-gray-100 rounded-2xl animate-pulse"></div>
              <div className="space-y-4">
                <div className="h-4 bg-gray-100 rounded animate-pulse w-1/3"></div>
                <div className="h-8 bg-gray-100 rounded animate-pulse"></div>
                <div className="h-6 bg-gray-100 rounded animate-pulse w-1/2"></div>
                <div className="h-24 bg-gray-100 rounded animate-pulse"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!product) return null;

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb / Back button */}
        <Link
          href="/produk"
          className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-green-600 mb-6 group"
        >
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
          Kembali ke Produk
        </Link>

        {/* Konten Detail */}
        <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
          <div className="grid md:grid-cols-2 gap-0">
            {/* Gambar Produk */}
            <div className="relative aspect-square bg-gray-50">
              <Image
                src={product.image}
                alt={product.name}
                fill
                className="object-cover"
                sizes="(max-width: 768px) 100vw, 50vw"
                priority
              />
            </div>

            {/* Info Produk */}
            <div className="p-6 md:p-8 flex flex-col">
              {/* Kategori */}
              <div className="flex items-center gap-2 mb-3">
                <Tag className="w-3 h-3 text-green-500" />
                <span className="text-xs text-green-600 font-medium">
                  {product.category.name}
                </span>
              </div>

              {/* Nama Produk */}
              <h1 className="text-2xl font-bold text-gray-900 mb-2">
                {product.name}
              </h1>

              {/* Harga */}
              <p className="text-3xl font-extrabold text-green-600 mb-4">
                {formatHarga(product.price)}
              </p>

              {/* Detail Atribut */}
              <div className="flex flex-wrap gap-2 mb-4">
                <span
                  className={`text-xs font-medium px-3 py-1 rounded-full border ${getConditionColor(
                    product.condition
                  )}`}
                >
                  Kondisi: {product.condition}
                </span>
                <span className="text-xs font-medium px-3 py-1 rounded-full border bg-gray-50 text-gray-600 border-gray-200">
                  Ukuran: {product.size}
                </span>
                <span
                  className={`text-xs font-medium px-3 py-1 rounded-full border flex items-center gap-1 ${
                    product.stock > 0
                      ? "bg-green-50 text-green-700 border-green-200"
                      : "bg-red-50 text-red-700 border-red-200"
                  }`}
                >
                  <Package className="w-3 h-3" />
                  Stok: {product.stock > 0 ? product.stock : "Habis"}
                </span>
              </div>

              {/* Deskripsi */}
              <p className="text-sm text-gray-600 leading-relaxed mb-6">
                {product.description}
              </p>

              {/* Selector Jumlah */}
              {product.stock > 0 && (
                <div className="flex items-center gap-3 mb-6">
                  <span className="text-sm font-medium text-gray-700">Jumlah:</span>
                  <div className="flex items-center border border-gray-200 rounded-xl overflow-hidden">
                    <button
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      className="px-3 py-2 hover:bg-gray-50 text-gray-600 font-bold"
                    >
                      −
                    </button>
                    <span className="px-4 py-2 text-sm font-semibold text-gray-900 min-w-[40px] text-center">
                      {quantity}
                    </span>
                    <button
                      onClick={() =>
                        setQuantity(Math.min(product.stock, quantity + 1))
                      }
                      className="px-3 py-2 hover:bg-gray-50 text-gray-600 font-bold"
                    >
                      +
                    </button>
                  </div>
                </div>
              )}

              {/* Tombol Aksi */}
              <div className="flex gap-3 mt-auto">
                <button
                  onClick={handleAddToCart}
                  disabled={product.stock === 0}
                  className="flex-1 flex items-center justify-center gap-2 bg-green-500 hover:bg-green-600 disabled:bg-gray-200 disabled:cursor-not-allowed text-white disabled:text-gray-400 font-semibold py-3 rounded-xl transition-colors"
                >
                  <ShoppingCart className="w-5 h-5" />
                  {product.stock === 0 ? "Stok Habis" : "Tambah ke Keranjang"}
                </button>

                <button
                  onClick={handleToggleWishlist}
                  className={`p-3 rounded-xl border transition-colors ${
                    isInWishlist
                      ? "bg-red-50 text-red-500 border-red-200 hover:bg-red-100"
                      : "bg-gray-50 text-gray-400 border-gray-200 hover:text-red-500 hover:bg-red-50 hover:border-red-200"
                  }`}
                  aria-label={isInWishlist ? "Hapus dari wishlist" : "Tambah ke wishlist"}
                >
                  <Heart
                    className="w-5 h-5"
                    fill={isInWishlist ? "currentColor" : "none"}
                  />
                </button>
              </div>

              {/* Info tambahan */}
              <div className="mt-4 flex items-center gap-2 text-xs text-gray-400 border-t border-gray-100 pt-4">
                <CheckCircle className="w-3 h-3 text-green-500" />
                <span>Item sudah dicek dan dikurasi oleh tim ReWear.id</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
    </div>
  );
}
