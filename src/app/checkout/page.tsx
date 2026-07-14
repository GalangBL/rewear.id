"use client";

// ============================================
// Halaman Checkout ReWear.id
// Form pengiriman + ringkasan pesanan + Midtrans payment
// ============================================

import { useState, useEffect, useCallback } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Script from "next/script";
import {
  ArrowLeft,
  ShoppingBag,
  MapPin,
  User,
  Phone,
  FileText,
  CheckCircle,
  Tag,
  Truck,
} from "lucide-react";
import { CartItemWithProduct } from "@/types";

// Deklarasi tipe untuk Midtrans Snap
declare global {
  interface Window {
    snap: {
      pay: (
        token: string,
        options: {
          onSuccess: (result: unknown) => void;
          onPending: (result: unknown) => void;
          onError: (result: unknown) => void;
          onClose: () => void;
        },
      ) => void;
    };
  }
}

// Format harga ke Rupiah
function formatHarga(harga: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(harga);
}

// Tipe data form checkout
type CheckoutForm = {
  nama: string;
  telepon: string;
  alamat: string;
  kota: string;
  kodePos: string;
  catatan: string;
  metodePengiriman: "reguler" | "express";
};

// Biaya pengiriman
const ONGKIR = {
  reguler: 0, // Gratis
  express: 15000, // Rp 15.000
};

const MIDTRANS_CLIENT_KEY = process.env.NEXT_PUBLIC_MIDTRANS_CLIENT_KEY || "";
const IS_PRODUCTION = process.env.NEXT_PUBLIC_MIDTRANS_IS_PRODUCTION === "true";
const SNAP_URL = IS_PRODUCTION
  ? "https://app.midtrans.com/snap/snap.js"
  : "https://app.sandbox.midtrans.com/snap/snap.js";

export default function CheckoutPage() {
  const router = useRouter();

  const [items, setItems] = useState<CartItemWithProduct[]>([]);
  const [totalPrice, setTotalPrice] = useState(0);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [sukses, setSukses] = useState(false);
  const [nomorPesanan, setNomorPesanan] = useState("");

  // State form
  const [form, setForm] = useState<CheckoutForm>({
    nama: "",
    telepon: "",
    alamat: "",
    kota: "",
    kodePos: "",
    catatan: "",
    metodePengiriman: "reguler",
  });

  // Ambil data keranjang
  const fetchCart = useCallback(async () => {
    try {
      const res = await fetch("/api/cart");
      const data = await res.json();
      const cartItems = data.items || [];

      // Kalau keranjang kosong, redirect ke keranjang
      if (cartItems.length === 0) {
        router.push("/keranjang");
        return;
      }

      setItems(cartItems);
      setTotalPrice(data.totalPrice || 0);
    } catch (error) {
      console.error("Error:", error);
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    fetchCart();
  }, [fetchCart]);

  // Update field form
  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >,
  ) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  // Total akhir dengan ongkir
  const ongkir = ONGKIR[form.metodePengiriman];
  const totalAkhir = totalPrice + ongkir;
  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);

  // Submit pesanan - buat token Midtrans lalu buka Snap popup
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Cek apakah Snap sudah load
    if (!window.snap) {
      alert(
        "Payment gateway belum siap. Tunggu beberapa detik lalu coba lagi.",
      );
      return;
    }

    setSubmitting(true);

    try {
      const res = await fetch("/api/payment/create-token", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          items: items.map((item) => ({
            productId: item.product.id,
            productName: item.product.name,
            quantity: item.quantity,
            price: item.product.price,
          })),
          totalHarga: totalAkhir,
          ongkir,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Gagal membuat token pembayaran");
      }

      // Buka Midtrans Snap popup
      window.snap.pay(data.snapToken, {
        onSuccess: () => {
          setNomorPesanan(data.nomorPesanan);
          setSukses(true);
          setSubmitting(false);
        },
        onPending: () => {
          setNomorPesanan(data.nomorPesanan);
          setSukses(true);
          setSubmitting(false);
        },
        onError: () => {
          alert("Pembayaran gagal. Silakan coba lagi.");
          setSubmitting(false);
        },
        onClose: () => {
          // User menutup popup tanpa bayar
          setSubmitting(false);
        },
      });
    } catch (error) {
      console.error("Error checkout:", error);
      const msg = error instanceof Error ? error.message : "Terjadi kesalahan";
      alert(msg + ". Silakan coba lagi.");
      setSubmitting(false);
    }
  };

  // ============================================
  // TAMPILAN SUKSES
  // ============================================
  if (sukses) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center py-12 px-4">
        <div
          className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 text-center"
          translate="no"
        >
          {/* Animasi centang */}
          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle className="w-10 h-10 text-green-500" />
          </div>

          <h1 className="text-2xl font-bold text-gray-900 mb-2">
            Pesanan Berhasil! 🎉
          </h1>
          <p className="text-gray-500 text-sm mb-6">
            Terima kasih sudah belanja di ReWear.id. Pesanan kamu sedang
            diproses oleh tim kami.
          </p>

          {/* Nomor Pesanan */}
          <div className="bg-green-50 border border-green-200 rounded-xl p-4 mb-6">
            <p className="text-xs text-gray-500 mb-1">Nomor Pesanan</p>
            <p className="text-lg font-bold text-green-700 tracking-wider">
              {nomorPesanan}
            </p>
          </div>

          {/* Info pengiriman */}
          <div className="text-left space-y-3 mb-6 text-sm">
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 bg-blue-50 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                <span className="text-blue-500 text-xs font-bold">1</span>
              </div>
              <div>
                <p className="font-medium text-gray-800">
                  Pesanan Dikonfirmasi
                </p>
                <p className="text-gray-500 text-xs">
                  Tim kami akan memverifikasi pesanan
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 bg-yellow-50 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                <span className="text-yellow-500 text-xs font-bold">2</span>
              </div>
              <div>
                <p className="font-medium text-gray-800">Dikemas</p>
                <p className="text-gray-500 text-xs">
                  Produk dikemas dengan aman
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 bg-green-50 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                <span className="text-green-500 text-xs font-bold">3</span>
              </div>
              <div>
                <p className="font-medium text-gray-800">Dikirim ke Alamatmu</p>
                <p className="text-gray-500 text-xs">
                  {form.metodePengiriman === "express"
                    ? "Estimasi 1-2 hari kerja"
                    : "Estimasi 3-5 hari kerja"}
                </p>
              </div>
            </div>
          </div>

          {/* Tombol */}
          <div className="space-y-3">
            <Link
              href="/produk"
              className="block w-full bg-green-500 hover:bg-green-600 text-white font-semibold py-3 rounded-xl text-sm transition-colors"
            >
              Lanjut Belanja
            </Link>
            <Link
              href="/"
              className="block w-full text-gray-500 hover:text-gray-700 text-sm py-2"
            >
              Kembali ke Beranda
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // ============================================
  // LOADING
  // ============================================
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-5xl mx-auto px-4">
          <div className="h-8 bg-gray-200 rounded animate-pulse w-40 mb-8"></div>
          <div className="grid md:grid-cols-3 gap-6">
            <div className="md:col-span-2 bg-white rounded-2xl h-96 animate-pulse"></div>
            <div className="bg-white rounded-2xl h-64 animate-pulse"></div>
          </div>
        </div>
      </div>
    );
  }

  // ============================================
  // FORM CHECKOUT
  // ============================================
  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <Script
        src={SNAP_URL}
        data-client-key={MIDTRANS_CLIENT_KEY}
        strategy="afterInteractive"
      />
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <Link
          href="/keranjang"
          className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-green-600 mb-6 group"
        >
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
          Kembali ke Keranjang
        </Link>

        <div className="flex items-center gap-3 mb-8">
          <div className="p-2 bg-green-50 rounded-xl">
            <ShoppingBag className="w-6 h-6 text-green-600" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Checkout</h1>
            <p className="text-sm text-gray-500">Lengkapi data pengiriman</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} translate="no">
          <div className="grid md:grid-cols-3 gap-6">
            {/* ---- KOLOM KIRI: Form Data Diri & Pengiriman ---- */}
            <div className="md:col-span-2 space-y-5">
              {/* Section: Data Penerima */}
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
                <h2 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <User className="w-4 h-4 text-green-500" />
                  Data Penerima
                </h2>

                <div className="grid sm:grid-cols-2 gap-4">
                  {/* Nama Lengkap */}
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-medium text-gray-700 mb-1">
                      Nama Lengkap <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      name="nama"
                      required
                      value={form.nama}
                      onChange={handleChange}
                      placeholder="Contoh: Budi Santoso"
                      className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                    />
                  </div>

                  {/* Nomor Telepon */}
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-medium text-gray-700 mb-1">
                      Nomor Telepon (WhatsApp){" "}
                      <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <input
                        type="tel"
                        name="telepon"
                        required
                        value={form.telepon}
                        onChange={handleChange}
                        placeholder="08xxxxxxxxxx"
                        className="w-full border border-gray-200 rounded-xl pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Section: Alamat Pengiriman */}
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
                <h2 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-green-500" />
                  Alamat Pengiriman
                </h2>

                <div className="space-y-4">
                  {/* Alamat Lengkap */}
                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">
                      Alamat Lengkap <span className="text-red-500">*</span>
                    </label>
                    <textarea
                      name="alamat"
                      required
                      rows={3}
                      value={form.alamat}
                      onChange={handleChange}
                      placeholder="Nama jalan, nomor rumah, RT/RW, kelurahan, kecamatan..."
                      className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent resize-none"
                    />
                  </div>

                  <div className="grid sm:grid-cols-2 gap-4">
                    {/* Kota */}
                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-1">
                        Kota / Kabupaten <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        name="kota"
                        required
                        value={form.kota}
                        onChange={handleChange}
                        placeholder="Contoh: Jakarta Selatan"
                        className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                      />
                    </div>

                    {/* Kode Pos */}
                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-1">
                        Kode Pos <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        name="kodePos"
                        required
                        value={form.kodePos}
                        onChange={handleChange}
                        placeholder="12345"
                        maxLength={5}
                        className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Section: Metode Pengiriman */}
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
                <h2 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <Truck className="w-4 h-4 text-green-500" />
                  Metode Pengiriman
                </h2>

                <div className="space-y-3">
                  {/* Reguler */}
                  <label
                    className={`flex items-center justify-between p-4 border-2 rounded-xl cursor-pointer transition-colors ${
                      form.metodePengiriman === "reguler"
                        ? "border-green-500 bg-green-50"
                        : "border-gray-200 hover:border-green-300"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <input
                        type="radio"
                        name="metodePengiriman"
                        value="reguler"
                        checked={form.metodePengiriman === "reguler"}
                        onChange={handleChange}
                        className="accent-green-500"
                      />
                      <div>
                        <p className="font-medium text-sm text-gray-800">
                          Reguler
                        </p>
                        <p className="text-xs text-gray-500">
                          Estimasi 3-5 hari kerja
                        </p>
                      </div>
                    </div>
                    <span className="text-sm font-bold text-green-600">
                      GRATIS
                    </span>
                  </label>

                  {/* Express */}
                  <label
                    className={`flex items-center justify-between p-4 border-2 rounded-xl cursor-pointer transition-colors ${
                      form.metodePengiriman === "express"
                        ? "border-green-500 bg-green-50"
                        : "border-gray-200 hover:border-green-300"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <input
                        type="radio"
                        name="metodePengiriman"
                        value="express"
                        checked={form.metodePengiriman === "express"}
                        onChange={handleChange}
                        className="accent-green-500"
                      />
                      <div>
                        <p className="font-medium text-sm text-gray-800">
                          Express
                        </p>
                        <p className="text-xs text-gray-500">
                          Estimasi 1-2 hari kerja
                        </p>
                      </div>
                    </div>
                    <span className="text-sm font-bold text-gray-700">
                      {formatHarga(15000)}
                    </span>
                  </label>
                </div>
              </div>

              {/* Section: Catatan */}
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
                <h2 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <FileText className="w-4 h-4 text-green-500" />
                  Catatan Pesanan{" "}
                  <span className="text-xs font-normal text-gray-400">
                    (opsional)
                  </span>
                </h2>
                <textarea
                  name="catatan"
                  rows={2}
                  value={form.catatan}
                  onChange={handleChange}
                  placeholder="Contoh: Tolong dibungkus rapi, hadiah untuk teman..."
                  className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent resize-none"
                />
              </div>
            </div>

            {/* ---- KOLOM KANAN: Ringkasan Pesanan ---- */}
            <div className="md:col-span-1">
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 sticky top-24">
                <h2 className="font-bold text-gray-900 mb-4">
                  Ringkasan Pesanan
                </h2>

                {/* Daftar produk */}
                <div className="space-y-3 mb-4 max-h-48 overflow-y-auto">
                  {items.map((item) => (
                    <div key={item.id} className="flex gap-3">
                      <div className="relative w-12 h-12 rounded-lg overflow-hidden bg-gray-50 flex-shrink-0">
                        <Image
                          src={item.product.image}
                          alt={item.product.name}
                          fill
                          className="object-cover"
                          sizes="48px"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-medium text-gray-800 line-clamp-2 leading-tight">
                          {item.product.name}
                        </p>
                        <div className="flex items-center gap-1 mt-0.5">
                          <Tag className="w-2.5 h-2.5 text-green-500" />
                          <span className="text-xs text-gray-400">
                            {item.product.size} · x{item.quantity}
                          </span>
                        </div>
                      </div>
                      <p className="text-xs font-bold text-gray-800 flex-shrink-0">
                        {formatHarga(item.product.price * item.quantity)}
                      </p>
                    </div>
                  ))}
                </div>

                {/* Rincian harga */}
                <div className="border-t border-gray-100 pt-4 space-y-2 text-sm mb-4">
                  <div className="flex justify-between text-gray-600">
                    <span>Subtotal ({totalItems} item)</span>
                    <span>{formatHarga(totalPrice)}</span>
                  </div>
                  <div className="flex justify-between text-gray-600">
                    <span>Ongkos Kirim</span>
                    <span
                      className={
                        ongkir === 0 ? "text-green-600 font-medium" : ""
                      }
                    >
                      {ongkir === 0 ? "GRATIS" : formatHarga(ongkir)}
                    </span>
                  </div>
                </div>

                <div className="border-t border-gray-100 pt-3 mb-5">
                  <div className="flex justify-between font-bold text-gray-900">
                    <span>Total</span>
                    <span className="text-green-600 text-lg">
                      {formatHarga(totalAkhir)}
                    </span>
                  </div>
                </div>

                {/* Info pembayaran */}
                <div className="bg-green-50 border border-green-200 rounded-xl p-3 mb-4 text-xs text-green-800">
                  💳 Bayar sekarang via Midtrans — transfer bank, kartu kredit,
                  GoPay, OVO, dan lainnya.
                </div>

                {/* Tombol Submit */}
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full bg-green-500 hover:bg-green-600 disabled:bg-green-300 disabled:cursor-not-allowed text-white font-semibold py-3 rounded-xl transition-colors flex items-center justify-center gap-2"
                >
                  {submitting ? (
                    <>
                      <svg
                        className="animate-spin h-4 w-4 text-white"
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                      >
                        <circle
                          className="opacity-25"
                          cx="12"
                          cy="12"
                          r="10"
                          stroke="currentColor"
                          strokeWidth="4"
                        ></circle>
                        <path
                          className="opacity-75"
                          fill="currentColor"
                          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                        ></path>
                      </svg>
                      Memproses...
                    </>
                  ) : (
                    <>
                      <ShoppingBag className="w-4 h-4" />
                      Buat Pesanan
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
