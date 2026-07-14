"use client";

// ============================================
// Halaman Keranjang Belanja
// Fitur: Lihat item, ubah qty, hapus, total harga
// ============================================

import { useState, useEffect, useCallback } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ShoppingCart,
  Trash2,
  Minus,
  Plus,
  ArrowRight,
  Tag,
} from "lucide-react";
import Toast from "@/components/Toast";
import { CartItemWithProduct } from "@/types";

// Format harga ke Rupiah
function formatHarga(harga: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(harga);
}

export default function KeranjangPage() {
  const [items, setItems] = useState<CartItemWithProduct[]>([]);
  const [totalPrice, setTotalPrice] = useState(0);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState<{
    message: string;
    type: "success" | "error";
  } | null>(null);

  const showToast = useCallback((message: string, type: "success" | "error") => {
    setToast({ message, type });
  }, []);

  // Ambil data keranjang
  const fetchCart = useCallback(async () => {
    try {
      const res = await fetch("/api/cart");
      const data = await res.json();
      setItems(data.items || []);
      setTotalPrice(data.totalPrice || 0);
    } catch (error) {
      console.error("Error mengambil keranjang:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCart();
  }, [fetchCart]);

  // Update quantity item
  const handleUpdateQuantity = async (itemId: number, newQuantity: number) => {
    if (newQuantity < 1) return;

    try {
      const res = await fetch(`/api/cart/${itemId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ quantity: newQuantity }),
      });

      if (res.ok) {
        // Update state lokal tanpa fetch ulang
        setItems((prev) =>
          prev.map((item) =>
            item.id === itemId ? { ...item, quantity: newQuantity } : item
          )
        );
        // Hitung ulang total
        setTotalPrice(
          items.reduce((sum, item) => {
            const qty = item.id === itemId ? newQuantity : item.quantity;
            return sum + item.product.price * qty;
          }, 0)
        );
      }
    } catch {
      showToast("Gagal mengubah jumlah", "error");
    }
  };

  // Hapus item dari keranjang
  const handleRemoveItem = async (itemId: number) => {
    try {
      const res = await fetch(`/api/cart/${itemId}`, { method: "DELETE" });
      if (res.ok) {
        const removedItem = items.find((item) => item.id === itemId);
        setItems((prev) => prev.filter((item) => item.id !== itemId));
        if (removedItem) {
          setTotalPrice(
            (prev) => prev - removedItem.product.price * removedItem.quantity
          );
        }
        showToast("Item dihapus dari keranjang", "success");
      }
    } catch {
      showToast("Gagal menghapus item", "error");
    }
  };

  // Hitung jumlah total item
  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-5xl mx-auto px-4 grid md:grid-cols-3 gap-6">
          <div className="md:col-span-2 space-y-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="bg-white rounded-2xl p-4 flex gap-4 animate-pulse">
                <div className="w-24 h-24 bg-gray-100 rounded-xl flex-shrink-0"></div>
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-gray-100 rounded w-1/3"></div>
                  <div className="h-5 bg-gray-100 rounded w-2/3"></div>
                  <div className="h-5 bg-gray-100 rounded w-1/4"></div>
                </div>
              </div>
            ))}
          </div>
          <div className="bg-white rounded-2xl p-4 h-48 animate-pulse"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex items-center gap-3 mb-8">
          <div className="p-2 bg-green-50 rounded-xl">
            <ShoppingCart className="w-6 h-6 text-green-600" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Keranjang Belanja</h1>
            <p className="text-sm text-gray-500">{totalItems} item</p>
          </div>
        </div>

        {items.length === 0 ? (
          // Keranjang kosong
          <div className="text-center py-20 bg-white rounded-2xl shadow-sm">
            <ShoppingCart className="w-16 h-16 text-gray-200 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-700 mb-2">
              Keranjang Kosong
            </h3>
            <p className="text-gray-500 text-sm mb-6">
              Yuk tambahkan produk thrift pilihan ke keranjang kamu
            </p>
            <Link
              href="/produk"
              className="inline-flex items-center gap-2 bg-green-500 text-white px-6 py-3 rounded-xl font-medium hover:bg-green-600 transition-colors"
            >
              Mulai Belanja <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        ) : (
          <div className="grid md:grid-cols-3 gap-6">
            {/* Daftar Item */}
            <div className="md:col-span-2 space-y-4">
              {items.map((item) => (
                <div
                  key={item.id}
                  className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4"
                >
                  <div className="flex gap-4">
                    {/* Gambar */}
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

                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1 mb-1">
                        <Tag className="w-3 h-3 text-green-500" />
                        <span className="text-xs text-green-600 font-medium">
                          {item.product.category.name}
                        </span>
                        <span className="text-xs text-gray-400 ml-1">
                          · Ukuran {item.product.size}
                        </span>
                      </div>
                      <Link href={`/produk/${item.product.id}`}>
                        <h3 className="font-semibold text-sm text-gray-900 hover:text-green-700 line-clamp-2 mb-1">
                          {item.product.name}
                        </h3>
                      </Link>
                      <p className="text-green-600 font-bold text-base">
                        {formatHarga(item.product.price)}
                      </p>
                    </div>

                    {/* Hapus */}
                    <button
                      onClick={() => handleRemoveItem(item.id)}
                      className="text-gray-300 hover:text-red-500 self-start transition-colors flex-shrink-0"
                      aria-label="Hapus item"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Kontrol Quantity & Subtotal */}
                  <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-50">
                    {/* Quantity controls */}
                    <div className="flex items-center border border-gray-200 rounded-xl overflow-hidden">
                      <button
                        onClick={() =>
                          handleUpdateQuantity(item.id, item.quantity - 1)
                        }
                        disabled={item.quantity <= 1}
                        className="p-2 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed"
                        aria-label="Kurang"
                      >
                        <Minus className="w-3 h-3 text-gray-600" />
                      </button>
                      <span className="px-4 py-1.5 text-sm font-semibold text-gray-900 min-w-[40px] text-center">
                        {item.quantity}
                      </span>
                      <button
                        onClick={() =>
                          handleUpdateQuantity(item.id, item.quantity + 1)
                        }
                        className="p-2 hover:bg-gray-50"
                        aria-label="Tambah"
                      >
                        <Plus className="w-3 h-3 text-gray-600" />
                      </button>
                    </div>

                    {/* Subtotal */}
                    <p className="text-sm font-bold text-gray-900">
                      Subtotal:{" "}
                      <span className="text-green-600">
                        {formatHarga(item.product.price * item.quantity)}
                      </span>
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {/* Ringkasan Belanja */}
            <div className="md:col-span-1">
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 sticky top-24">
                <h2 className="font-bold text-gray-900 mb-4">Ringkasan Belanja</h2>

                <div className="space-y-2 text-sm mb-4">
                  <div className="flex justify-between text-gray-600">
                    <span>Total Item</span>
                    <span>{totalItems} produk</span>
                  </div>
                  <div className="flex justify-between text-gray-600">
                    <span>Subtotal</span>
                    <span>{formatHarga(totalPrice)}</span>
                  </div>
                  <div className="flex justify-between text-gray-500">
                    <span>Ongkir</span>
                    <span className="text-green-600 font-medium">Gratis</span>
                  </div>
                </div>

                <div className="border-t border-gray-100 pt-4 mb-5">
                  <div className="flex justify-between font-bold text-gray-900">
                    <span>Total Pembayaran</span>
                    <span className="text-green-600">{formatHarga(totalPrice)}</span>
                  </div>
                </div>

                <Link
                  href="/checkout"
                  className="block w-full bg-green-500 hover:bg-green-600 text-white font-semibold py-3 rounded-xl transition-colors mb-3 text-center"
                >
                  Checkout Sekarang
                </Link>

                <Link
                  href="/produk"
                  className="block text-center text-sm text-gray-500 hover:text-green-600 transition-colors"
                >
                  Lanjut Belanja
                </Link>
              </div>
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
