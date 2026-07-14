"use client";

// ============================================
// Halaman Wishlist - Produk Favorit
// ============================================

import { useState, useEffect, useCallback } from "react";
import Image from "next/image";
import Link from "next/link";
import { Heart, ShoppingCart, Trash2, ArrowRight } from "lucide-react";
import Toast from "@/components/Toast";
import { WishlistItemWithProduct } from "@/types";

// Format harga ke Rupiah
function formatHarga(harga: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(harga);
}

export default function WishlistPage() {
  const [items, setItems] = useState<WishlistItemWithProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState<{
    message: string;
    type: "success" | "error";
  } | null>(null);

  const showToast = useCallback((message: string, type: "success" | "error") => {
    setToast({ message, type });
  }, []);

  // Ambil data wishlist
  const fetchWishlist = useCallback(async () => {
    try {
      const res = await fetch("/api/wishlist");
      const data = await res.json();
      setItems(data);
    } catch (error) {
      console.error("Error mengambil wishlist:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchWishlist();
  }, [fetchWishlist]);

  // Hapus item dari wishlist
  const handleRemove = async (itemId: number) => {
    try {
      const res = await fetch(`/api/wishlist/${itemId}`, { method: "DELETE" });
      if (res.ok) {
        setItems((prev) => prev.filter((item) => item.id !== itemId));
        showToast("Item dihapus dari wishlist", "success");
      }
    } catch {
      showToast("Gagal menghapus item", "error");
    }
  };

  // Pindahkan ke keranjang
  const handleMoveToCart = async (productId: number, itemId: number) => {
    try {
      const res = await fetch("/api/cart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId }),
      });

      if (res.ok) {
        // Hapus dari wishlist setelah berhasil masuk keranjang
        await handleRemove(itemId);
        showToast("Produk dipindahkan ke keranjang!", "success");
      } else {
        showToast("Gagal menambahkan ke keranjang", "error");
      }
    } catch {
      showToast("Terjadi kesalahan", "error");
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-4xl mx-auto px-4">
          <div className="space-y-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="bg-white rounded-2xl p-4 flex gap-4 animate-pulse">
                <div className="w-24 h-24 bg-gray-100 rounded-xl"></div>
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-gray-100 rounded w-1/3"></div>
                  <div className="h-5 bg-gray-100 rounded w-2/3"></div>
                  <div className="h-5 bg-gray-100 rounded w-1/4"></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex items-center gap-3 mb-8">
          <div className="p-2 bg-red-50 rounded-xl">
            <Heart className="w-6 h-6 text-red-500" fill="currentColor" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Wishlist Saya</h1>
            <p className="text-sm text-gray-500">{items.length} produk tersimpan</p>
          </div>
        </div>

        {/* Konten */}
        {items.length === 0 ? (
          // Tampilan wishlist kosong
          <div className="text-center py-20 bg-white rounded-2xl shadow-sm">
            <Heart className="w-16 h-16 text-gray-200 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-700 mb-2">
              Wishlist Masih Kosong
            </h3>
            <p className="text-gray-500 text-sm mb-6">
              Simpan produk favorit kamu di sini untuk dibeli nanti
            </p>
            <Link
              href="/produk"
              className="inline-flex items-center gap-2 bg-green-500 text-white px-6 py-3 rounded-xl font-medium hover:bg-green-600 transition-colors"
            >
              Jelajahi Produk <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {items.map((item) => (
              <div
                key={item.id}
                className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 flex gap-4 group"
              >
                {/* Gambar produk */}
                <Link href={`/produk/${item.product.id}`} className="flex-shrink-0">
                  <div className="relative w-24 h-24 rounded-xl overflow-hidden bg-gray-50">
                    <Image
                      src={item.product.image}
                      alt={item.product.name}
                      fill
                      className="object-cover"
                      sizes="96px"
                    />
                  </div>
                </Link>

                {/* Info produk */}
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-green-600 font-medium mb-1">
                    {item.product.category.name} · Ukuran {item.product.size}
                  </p>
                  <Link href={`/produk/${item.product.id}`}>
                    <h3 className="font-semibold text-gray-900 text-sm mb-1 hover:text-green-700 line-clamp-2">
                      {item.product.name}
                    </h3>
                  </Link>
                  <p className="text-green-600 font-bold">
                    {formatHarga(item.product.price)}
                  </p>
                  <p className="text-xs text-gray-400 mt-1">
                    Kondisi: {item.product.condition}
                  </p>
                </div>

                {/* Tombol aksi */}
                <div className="flex flex-col gap-2 flex-shrink-0">
                  <button
                    onClick={() => handleMoveToCart(item.product.id, item.id)}
                    disabled={item.product.stock === 0}
                    className="flex items-center gap-1 text-xs font-medium text-white bg-green-500 hover:bg-green-600 disabled:bg-gray-200 disabled:text-gray-400 px-3 py-2 rounded-xl transition-colors"
                  >
                    <ShoppingCart className="w-3 h-3" />
                    {item.product.stock === 0 ? "Habis" : "Ke Keranjang"}
                  </button>
                  <button
                    onClick={() => handleRemove(item.id)}
                    className="flex items-center gap-1 text-xs font-medium text-red-500 hover:text-red-600 hover:bg-red-50 px-3 py-2 rounded-xl transition-colors"
                  >
                    <Trash2 className="w-3 h-3" />
                    Hapus
                  </button>
                </div>
              </div>
            ))}

            {/* Link ke produk */}
            <div className="text-center pt-4">
              <Link
                href="/produk"
                className="text-sm text-green-600 hover:text-green-700 font-medium inline-flex items-center gap-1"
              >
                Lanjut Belanja <ArrowRight className="w-3 h-3" />
              </Link>
            </div>
          </div>
        )}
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
