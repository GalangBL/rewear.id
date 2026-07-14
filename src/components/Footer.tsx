// ============================================
// Footer Component - Bagian bawah halaman
// ============================================

import Link from "next/link";
import { Leaf, Instagram, Twitter, Heart } from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-gray-900 text-gray-300" translate="no">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Kolom 1: Tentang ReWear.id */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center">
                <Leaf className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold text-white">
                Re<span className="text-green-400">Wear</span>.id
              </span>
            </div>
            <p className="text-sm text-gray-400 leading-relaxed">
              Platform thrift fashion terpercaya untuk mahasiswa dan generasi
              muda. Belanja pakaian pre-loved berkualitas, hemat uang, dan jaga
              lingkungan.
            </p>
            {/* Ikon sosial media */}
            <div className="flex gap-3 mt-4">
              <a
                href="#"
                aria-label="Instagram ReWear.id"
                className="p-2 bg-gray-800 rounded-full hover:bg-green-600 transition-colors"
              >
                <Instagram className="w-4 h-4" />
              </a>
              <a
                href="#"
                aria-label="Twitter ReWear.id"
                className="p-2 bg-gray-800 rounded-full hover:bg-green-600 transition-colors"
              >
                <Twitter className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Kolom 2: Link Cepat */}
          <div>
            <h3 className="text-white font-semibold mb-4">Navigasi</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link
                  href="/"
                  className="hover:text-green-400 transition-colors"
                >
                  Beranda
                </Link>
              </li>
              <li>
                <Link
                  href="/produk"
                  className="hover:text-green-400 transition-colors"
                >
                  Semua Produk
                </Link>
              </li>
              <li>
                <Link
                  href="/wishlist"
                  className="hover:text-green-400 transition-colors"
                >
                  Wishlist
                </Link>
              </li>
              <li>
                <Link
                  href="/keranjang"
                  className="hover:text-green-400 transition-colors"
                >
                  Keranjang Belanja
                </Link>
              </li>
              <li>
                <Link
                  href="/admin"
                  className="hover:text-green-400 transition-colors"
                >
                  Dashboard Admin
                </Link>
              </li>
            </ul>
          </div>

          {/* Kolom 3: Informasi */}
          <div>
            <h3 className="text-white font-semibold mb-4">Kondisi Produk</h3>
            <ul className="space-y-2 text-sm text-gray-400">
              <li className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-green-500 inline-block"></span>
                <span>
                  <strong className="text-white">Baru</strong> - Belum pernah
                  dipakai
                </span>
              </li>
              <li className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-blue-400 inline-block"></span>
                <span>
                  <strong className="text-white">Sangat Baik</strong> - Hampir
                  seperti baru
                </span>
              </li>
              <li className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-yellow-400 inline-block"></span>
                <span>
                  <strong className="text-white">Baik</strong> - Sedikit bekas
                  pakai
                </span>
              </li>
              <li className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-orange-400 inline-block"></span>
                <span>
                  <strong className="text-white">Cukup</strong> - Jelas bekas
                  pakai
                </span>
              </li>
            </ul>
          </div>
        </div>

        {/* Copyright */}
        <div className="border-t border-gray-800 mt-8 pt-6 text-center text-sm text-gray-500">
          <p className="flex items-center justify-center gap-1">
            © 2024 ReWear.id · Dibuat dengan{" "}
            <Heart className="w-3 h-3 text-red-400 inline" /> untuk lingkungan
            yang lebih baik
          </p>
        </div>
      </div>
    </footer>
  );
}
