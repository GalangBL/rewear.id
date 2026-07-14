"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ShoppingBag,
  ArrowRight,
  Recycle,
  Sparkles,
  TrendingUp,
  Shield,
  Heart,
  Star,
  ChevronRight,
} from "lucide-react";
import ProductCard from "@/components/ProductCard";
import Toast from "@/components/Toast";
import { ProductWithCategory, Category } from "@/types";

// Icon per kategori
const CATEGORY_ICONS: Record<string, string> = {
  Kaos: "👕",
  Kemeja: "👔",
  Jaket: "🧥",
  Celana: "👖",
  Dress: "👗",
  Outer: "🪡",
};

// Testimoni dummy
const TESTIMONIALS = [
  {
    name: "Aira R.",
    role: "Mahasiswi UI",
    text: "Dapet kemeja flannel keren cuma 95rb! Kualitasnya masih bagus banget, ga nyangka harganya segitu.",
    rating: 5,
    avatar: "AR",
    color: "bg-pink-100 text-pink-600",
  },
  {
    name: "Bagas D.",
    role: "Mahasiswa ITB",
    text: "ReWear.id jadi go-to buat thrifting online. Koleksinya lengkap dan gambarnya sesuai aslinya.",
    rating: 5,
    avatar: "BD",
    color: "bg-blue-100 text-blue-600",
  },
  {
    name: "Cinta M.",
    role: "Content Creator",
    text: "Udah beli 3x di sini. Blazer vintage yang aku dapet jadi favorit banyak followers!",
    rating: 5,
    avatar: "CM",
    color: "bg-green-100 text-green-600",
  },
];

export default function HomePage() {
  const [products, setProducts] = useState<ProductWithCategory[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [wishlistIds, setWishlistIds] = useState<Set<number>>(new Set());
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" } | null>(null);
  const [loading, setLoading] = useState(true);

  const showToast = useCallback((message: string, type: "success" | "error") => {
    setToast({ message, type });
  }, []);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [productsRes, categoriesRes, wishlistRes] = await Promise.all([
          fetch("/api/products"),
          fetch("/api/categories"),
          fetch("/api/wishlist"),
        ]);
        const productsData = await productsRes.json();
        const categoriesData = await categoriesRes.json();
        const wishlistData = await wishlistRes.json();
        setProducts(productsData.slice(0, 8));
        setCategories(categoriesData);
        const ids = new Set<number>(wishlistData.map((i: { productId: number }) => i.productId));
        setWishlistIds(ids);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleAddToCart = async (productId: number) => {
    try {
      const res = await fetch("/api/cart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId }),
      });
      if (res.ok) showToast("Ditambahkan ke keranjang!", "success");
      else showToast("Gagal menambahkan ke keranjang", "error");
    } catch {
      showToast("Terjadi kesalahan", "error");
    }
  };

  const handleToggleWishlist = async (productId: number) => {
    if (wishlistIds.has(productId)) {
      try {
        const res = await fetch("/api/wishlist");
        const items = await res.json();
        const item = items.find((i: { productId: number; id: number }) => i.productId === productId);
        if (item) {
          await fetch(`/api/wishlist/${item.id}`, { method: "DELETE" });
          setWishlistIds((prev) => { const n = new Set(prev); n.delete(productId); return n; });
          showToast("Dihapus dari wishlist", "success");
        }
      } catch { showToast("Gagal", "error"); }
    } else {
      try {
        const res = await fetch("/api/wishlist", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ productId }),
        });
        if (res.ok) {
          setWishlistIds((prev) => new Set(prev).add(productId));
          showToast("Ditambahkan ke wishlist!", "success");
        }
      } catch { showToast("Terjadi kesalahan", "error"); }
    }
  };

  return (
    <div className="overflow-x-hidden">

      {/* ================================================================
          HERO SECTION — Full-width dengan gradient modern
          ================================================================ */}
      <section className="relative min-h-[88vh] flex items-center bg-[#0a0a0a] overflow-hidden">

        {/* Background: grid pattern */}
        <div
          className="absolute inset-0 opacity-[0.04]"
          style={{
            backgroundImage: `linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)`,
            backgroundSize: "60px 60px",
          }}
        />

        {/* Glow blobs */}
        <div className="absolute top-[-100px] left-[-100px] w-[500px] h-[500px] rounded-full bg-green-500 opacity-10 blur-[120px]" />
        <div className="absolute bottom-[-80px] right-[-80px] w-[400px] h-[400px] rounded-full bg-emerald-400 opacity-10 blur-[100px]" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[300px] rounded-full bg-green-600 opacity-5 blur-[80px]" />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 w-full">
          <div className="grid lg:grid-cols-2 gap-12 items-center">

            {/* Teks Kiri */}
            <div>
              {/* Pill badge */}
              <div className="inline-flex items-center gap-2 bg-green-500/10 border border-green-500/20 text-green-400 text-xs font-medium px-4 py-2 rounded-full mb-6">
                <Recycle className="w-3.5 h-3.5" />
                #ThriftForGood · Fashion Ramah Lingkungan
              </div>

              <h1 className="text-5xl md:text-6xl lg:text-7xl font-black text-white leading-[1.05] tracking-tight mb-6">
                Thrift
                <span className="block text-transparent bg-clip-text bg-gradient-to-r from-green-400 to-emerald-300">
                  Stylish.
                </span>
                <span className="block text-white/80 text-4xl md:text-5xl font-bold mt-1">
                  Harga Hemat.
                </span>
              </h1>

              <p className="text-gray-400 text-base md:text-lg leading-relaxed mb-8 max-w-md">
                Koleksi pakaian pre-loved berkualitas untuk mahasiswa dan
                generasi muda. Tampil keren tanpa kantong bolong.
              </p>

              {/* CTA Buttons */}
              <div className="flex flex-wrap gap-3 mb-10">
                <Link
                  href="/produk"
                  className="inline-flex items-center gap-2 bg-green-500 hover:bg-green-400 text-black font-bold px-7 py-3.5 rounded-2xl transition-all hover:shadow-[0_0_30px_rgba(34,197,94,0.4)] group"
                >
                  <ShoppingBag className="w-5 h-5" />
                  Belanja Sekarang
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </Link>
                <a
                  href="#produk-terbaru"
                  className="inline-flex items-center gap-2 bg-white/5 hover:bg-white/10 border border-white/10 text-white font-semibold px-7 py-3.5 rounded-2xl transition-all"
                >
                  Lihat Koleksi
                </a>
              </div>

              {/* Stats Row */}
              <div className="flex items-center gap-6 pt-6 border-t border-white/10">
                {[
                  { val: "500+", label: "Pelanggan" },
                  { val: "100+", label: "Produk Thrift" },
                  { val: "4.9★", label: "Rating" },
                ].map((s) => (
                  <div key={s.label}>
                    <p className="text-xl font-bold text-white">{s.val}</p>
                    <p className="text-xs text-gray-500">{s.label}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Kanan: Product showcase cards */}
            <div className="hidden lg:block relative h-[520px]">
              {/* Card utama */}
              <div className="absolute top-4 right-0 w-64 bg-white/5 border border-white/10 backdrop-blur-md rounded-3xl overflow-hidden">
                <div className="relative h-64 bg-gradient-to-br from-green-900/40 to-emerald-900/20">
                  {products[0] && (
                    <Image
                      src={products[0].image}
                      alt={products[0].name}
                      fill
                      className="object-cover opacity-80"
                      sizes="256px"
                    />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                  <span className="absolute top-3 left-3 bg-green-500 text-black text-[10px] font-bold px-2 py-1 rounded-full">
                    NEW
                  </span>
                </div>
                <div className="p-4">
                  <p className="text-white text-xs font-medium line-clamp-1">
                    {products[0]?.name || "Kaos Vintage Band"}
                  </p>
                  <p className="text-green-400 font-bold text-sm mt-1">
                    Rp {products[0]?.price?.toLocaleString("id-ID") || "85.000"}
                  </p>
                </div>
              </div>

              {/* Card kecil kiri */}
              <div className="absolute top-48 left-0 w-52 bg-white/5 border border-white/10 backdrop-blur-md rounded-3xl overflow-hidden">
                <div className="relative h-48 bg-gradient-to-br from-blue-900/40 to-purple-900/20">
                  {products[1] && (
                    <Image
                      src={products[1].image}
                      alt={products[1].name}
                      fill
                      className="object-cover opacity-80"
                      sizes="208px"
                    />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                </div>
                <div className="p-3">
                  <p className="text-white text-xs font-medium line-clamp-1">
                    {products[1]?.name || "Kemeja Oxford"}
                  </p>
                  <p className="text-green-400 font-bold text-xs mt-0.5">
                    Rp {products[1]?.price?.toLocaleString("id-ID") || "75.000"}
                  </p>
                </div>
              </div>

              {/* Floating badge */}
              <div className="absolute bottom-16 right-4 bg-green-500 text-black rounded-2xl px-4 py-3 shadow-lg shadow-green-500/30">
                <div className="flex items-center gap-2">
                  <Recycle className="w-4 h-4" />
                  <div>
                    <p className="text-[10px] font-medium opacity-70">Sudah Terjual</p>
                    <p className="text-sm font-black">1.200+ item</p>
                  </div>
                </div>
              </div>

              {/* Floating rating */}
              <div className="absolute top-0 left-16 bg-white/10 border border-white/20 backdrop-blur-md rounded-2xl px-3 py-2.5">
                <div className="flex items-center gap-1.5">
                  <div className="flex">
                    {[1,2,3,4,5].map(i => (
                      <Star key={i} className="w-3 h-3 text-yellow-400 fill-yellow-400" />
                    ))}
                  </div>
                  <span className="text-white text-xs font-semibold">4.9</span>
                </div>
                <p className="text-gray-400 text-[10px] mt-0.5">500+ ulasan</p>
              </div>
            </div>
          </div>
        </div>

        {/* Wave bottom */}
        <div className="absolute bottom-0 left-0 right-0">
          <svg viewBox="0 0 1440 60" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full">
            <path d="M0 60L1440 60L1440 20C1200 60 960 0 720 20C480 40 240 0 0 20L0 60Z" fill="#f9fafb" />
          </svg>
        </div>
      </section>

      {/* ================================================================
          SECTION: KEUNGGULAN
          ================================================================ */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              {
                icon: <Shield className="w-6 h-6" />,
                title: "Sudah Dikurasi",
                desc: "Setiap item dicek kualitasnya",
                bg: "bg-green-50",
                iconColor: "text-green-600",
              },
              {
                icon: <Recycle className="w-6 h-6" />,
                title: "Eco-Friendly",
                desc: "Kurangi limbah fashion dunia",
                bg: "bg-emerald-50",
                iconColor: "text-emerald-600",
              },
              {
                icon: <TrendingUp className="w-6 h-6" />,
                title: "Harga Terbaik",
                desc: "Mulai dari Rp 45.000",
                bg: "bg-blue-50",
                iconColor: "text-blue-600",
              },
              {
                icon: <Sparkles className="w-6 h-6" />,
                title: "Koleksi Unik",
                desc: "Vintage & limited pieces",
                bg: "bg-purple-50",
                iconColor: "text-purple-600",
              },
            ].map((item) => (
              <div
                key={item.title}
                className="flex flex-col items-center text-center p-5 bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow"
              >
                <div className={`${item.bg} ${item.iconColor} p-3 rounded-2xl mb-3`}>
                  {item.icon}
                </div>
                <p className="font-bold text-gray-900 text-sm mb-1">{item.title}</p>
                <p className="text-xs text-gray-500 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ================================================================
          SECTION: KATEGORI
          ================================================================ */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Heading */}
          <div className="flex items-end justify-between mb-10">
            <div>
              <p className="text-green-600 text-sm font-semibold tracking-widest uppercase mb-2">
                Kategori
              </p>
              <h2 className="text-3xl md:text-4xl font-black text-gray-900">
                Cari Berdasarkan
                <span className="text-green-500"> Jenis</span>
              </h2>
            </div>
            <Link
              href="/produk"
              className="hidden sm:flex items-center gap-1 text-sm font-medium text-gray-500 hover:text-green-600 group"
            >
              Semua Produk
              <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
            </Link>
          </div>

          {/* Grid kategori */}
          {loading ? (
            <div className="grid grid-cols-3 md:grid-cols-6 gap-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="h-28 bg-gray-100 rounded-2xl animate-pulse" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-3 md:grid-cols-6 gap-3">
              {categories.map((cat, idx) => {
                const colors = [
                  "from-green-400 to-emerald-500",
                  "from-blue-400 to-cyan-500",
                  "from-purple-400 to-pink-500",
                  "from-orange-400 to-amber-500",
                  "from-rose-400 to-pink-500",
                  "from-teal-400 to-green-500",
                ];
                return (
                  <Link
                    key={cat.id}
                    href={`/produk?categoryId=${cat.id}`}
                    className="group relative overflow-hidden rounded-2xl"
                  >
                    <div
                      className={`bg-gradient-to-br ${colors[idx % colors.length]} p-5 flex flex-col items-center justify-center gap-2 aspect-square group-hover:scale-105 transition-transform duration-300`}
                    >
                      <span className="text-3xl drop-shadow-sm">
                        {CATEGORY_ICONS[cat.name] || "👚"}
                      </span>
                      <span className="text-white text-xs font-bold text-center drop-shadow-sm">
                        {cat.name}
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* ================================================================
          SECTION: PRODUK TERBARU
          ================================================================ */}
      <section id="produk-terbaru" className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Heading */}
          <div className="flex items-end justify-between mb-10">
            <div>
              <p className="text-green-600 text-sm font-semibold tracking-widest uppercase mb-2">
                Terbaru
              </p>
              <h2 className="text-3xl md:text-4xl font-black text-gray-900">
                Pilihan
                <span className="text-green-500"> Thrift</span> Terkini
              </h2>
            </div>
            <Link
              href="/produk"
              className="hidden sm:flex items-center gap-1 text-sm font-medium text-gray-500 hover:text-green-600 group"
            >
              Lihat Semua
              <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
            </Link>
          </div>

          {loading ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-5">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="bg-white rounded-2xl overflow-hidden">
                  <div className="aspect-square bg-gray-100 animate-pulse" />
                  <div className="p-4 space-y-2">
                    <div className="h-3 bg-gray-100 rounded animate-pulse w-1/3" />
                    <div className="h-4 bg-gray-100 rounded animate-pulse" />
                    <div className="h-4 bg-gray-100 rounded animate-pulse w-1/2" />
                    <div className="h-8 bg-gray-100 rounded animate-pulse mt-2" />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-5">
              {products.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onAddToCart={handleAddToCart}
                  onAddToWishlist={handleToggleWishlist}
                  isInWishlist={wishlistIds.has(product.id)}
                />
              ))}
            </div>
          )}

          {/* Lihat Semua mobile */}
          <div className="sm:hidden text-center mt-8">
            <Link
              href="/produk"
              className="inline-flex items-center gap-2 bg-white border border-gray-200 text-gray-700 font-medium px-6 py-3 rounded-xl hover:border-green-400 hover:text-green-600 transition-colors"
            >
              Lihat Semua Produk <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* ================================================================
          SECTION: TESTIMONI
          ================================================================ */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <p className="text-green-600 text-sm font-semibold tracking-widest uppercase mb-2">
              Testimoni
            </p>
            <h2 className="text-3xl md:text-4xl font-black text-gray-900">
              Kata Mereka yang{" "}
              <span className="text-green-500">Sudah Beli</span>
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-5">
            {TESTIMONIALS.map((t) => (
              <div
                key={t.name}
                className="bg-gray-50 border border-gray-100 rounded-2xl p-6 hover:shadow-md transition-shadow"
              >
                {/* Bintang */}
                <div className="flex gap-0.5 mb-4">
                  {Array.from({ length: t.rating }).map((_, i) => (
                    <Star key={i} className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                  ))}
                </div>

                {/* Teks */}
                <p className="text-gray-700 text-sm leading-relaxed mb-5">
                  &quot;{t.text}&quot;
                </p>

                {/* Avatar */}
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 ${t.color} rounded-full flex items-center justify-center text-sm font-bold`}>
                    {t.avatar}
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900 text-sm">{t.name}</p>
                    <p className="text-xs text-gray-400">{t.role}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ================================================================
          SECTION: TENTANG — dua kolom modern
          ================================================================ */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            {/* Kiri: Visual */}
            <div className="relative">
              <div className="grid grid-cols-2 gap-3">
                {[
                  { bg: "bg-green-500", label: "2024", sub: "Tahun Berdiri" },
                  { bg: "bg-gray-900", label: "100%", sub: "Pre-loved" },
                  { bg: "bg-emerald-400", label: "0 kg", sub: "Limbah ke TPA" },
                  { bg: "bg-gray-800", label: "500+", sub: "Pelanggan Puas" },
                ].map((item) => (
                  <div
                    key={item.label}
                    className={`${item.bg} rounded-2xl p-6 flex flex-col justify-end aspect-square`}
                  >
                    <p className="text-white text-3xl font-black">{item.label}</p>
                    <p className="text-white/70 text-xs mt-1">{item.sub}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Kanan: Teks */}
            <div>
              <p className="text-green-600 text-sm font-semibold tracking-widest uppercase mb-3">
                Tentang Kami
              </p>
              <h2 className="text-3xl md:text-4xl font-black text-gray-900 mb-5 leading-tight">
                Fashion Thrift untuk
                <span className="text-green-500"> Generasi</span> yang Peduli
              </h2>
              <p className="text-gray-500 leading-relaxed mb-6 text-sm">
                ReWear.id lahir dari kesadaran bahwa industri fashion adalah salah satu
                penyumbang polusi terbesar di dunia. Kami hadir sebagai jembatan antara
                pakaian berkualitas yang terabaikan dengan mahasiswa dan anak muda yang
                ingin tampil stylish tanpa harus mengorbankan bumi.
              </p>

              <div className="space-y-3 mb-8">
                {[
                  "Setiap pembelian = mengurangi 1 pakaian dari TPA",
                  "Produk dikurasi manual oleh tim kami",
                  "Foto produk 100% asli, tidak ada filter berlebihan",
                ].map((item) => (
                  <div key={item} className="flex items-start gap-3">
                    <div className="w-5 h-5 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                      <div className="w-2 h-2 bg-green-500 rounded-full" />
                    </div>
                    <p className="text-sm text-gray-600">{item}</p>
                  </div>
                ))}
              </div>

              <Link
                href="/produk"
                className="inline-flex items-center gap-2 bg-gray-900 hover:bg-gray-800 text-white font-bold px-7 py-3.5 rounded-2xl transition-colors group"
              >
                Mulai Belanja
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================
          SECTION: CTA BANNER — dark modern
          ================================================================ */}
      <section className="py-20 bg-[#0a0a0a] relative overflow-hidden">
        {/* Glow */}
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-[600px] h-[200px] bg-green-500 opacity-10 blur-[100px] rounded-full" />
        </div>

        <div className="relative z-10 max-w-3xl mx-auto px-4 text-center">
          <div className="inline-flex items-center gap-2 bg-green-500/10 border border-green-500/20 text-green-400 text-xs font-medium px-4 py-2 rounded-full mb-6">
            <Heart className="w-3 h-3" />
            Thrift is a lifestyle
          </div>
          <h2 className="text-3xl md:text-5xl font-black text-white mb-5 leading-tight">
            Temukan Style-mu,
            <br />
            <span className="text-green-400">Jaga Bumi Kita.</span>
          </h2>
          <p className="text-gray-400 mb-8 text-sm md:text-base">
            Ribuan item thrift pilihan menunggumu. Belanja sekarang dan jadilah
            bagian dari gerakan fashion berkelanjutan.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link
              href="/produk"
              className="inline-flex items-center justify-center gap-2 bg-green-500 hover:bg-green-400 text-black font-bold px-8 py-4 rounded-2xl transition-all hover:shadow-[0_0_40px_rgba(34,197,94,0.4)] group"
            >
              <ShoppingBag className="w-5 h-5" />
              Jelajahi Koleksi
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
            <Link
              href="/wishlist"
              className="inline-flex items-center justify-center gap-2 bg-white/5 hover:bg-white/10 border border-white/10 text-white font-semibold px-8 py-4 rounded-2xl transition-all"
            >
              <Heart className="w-4 h-4" />
              Lihat Wishlist
            </Link>
          </div>
        </div>
      </section>

      {toast && (
        <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />
      )}
    </div>
  );
}
