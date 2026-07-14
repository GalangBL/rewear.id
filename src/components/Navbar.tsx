"use client";

// ============================================
// Navbar Component - Navigasi Utama ReWear.id
// Responsif dengan hamburger menu di mobile
// ============================================

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ShoppingCart, Heart, Menu, X, Leaf } from "lucide-react";

export default function Navbar() {
  // State untuk mobile menu
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  // Jumlah item di keranjang
  const [cartCount, setCartCount] = useState(0);
  // Jumlah item di wishlist
  const [wishlistCount, setWishlistCount] = useState(0);

  const pathname = usePathname();

  // Ambil jumlah item keranjang dan wishlist saat halaman dimuat
  useEffect(() => {
    fetchCounts();
  }, [pathname]); // Re-fetch saat navigasi

  const fetchCounts = async () => {
    try {
      // Ambil jumlah item keranjang
      const cartRes = await fetch("/api/cart");
      if (cartRes.ok) {
        const cartData = await cartRes.json();
        setCartCount(cartData.items?.length || 0);
      }

      // Ambil jumlah item wishlist
      const wishlistRes = await fetch("/api/wishlist");
      if (wishlistRes.ok) {
        const wishlistData = await wishlistRes.json();
        setWishlistCount(wishlistData.length || 0);
      }
    } catch (error) {
      console.error("Error mengambil jumlah item:", error);
    }
  };

  // Daftar menu navigasi
  const navLinks = [
    { href: "/", label: "Beranda" },
    { href: "/produk", label: "Produk" },
    { href: "/admin", label: "Admin" },
  ];

  return (
    <nav
      className="bg-white shadow-sm border-b border-green-100 sticky top-0 z-50"
      translate="no"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo ReWear.id */}
          <Link
            href="/"
            className="flex items-center gap-2 group"
            translate="no"
          >
            <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center group-hover:bg-green-600">
              <Leaf className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold text-gray-900">
              Re<span className="text-green-500">Wear</span>.id
            </span>
          </Link>

          {/* Menu Desktop */}
          <div className="hidden md:flex items-center gap-8">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`text-sm font-medium transition-colors ${
                  pathname === link.href
                    ? "text-green-600 border-b-2 border-green-500"
                    : "text-gray-600 hover:text-green-600"
                }`}
              >
                {link.label}
              </Link>
            ))}
          </div>

          {/* Ikon Keranjang & Wishlist */}
          <div className="flex items-center gap-3">
            {/* Wishlist */}
            <Link
              href="/wishlist"
              className="relative p-2 text-gray-600 hover:text-red-500 hover:bg-red-50 rounded-full"
              aria-label="Wishlist"
            >
              <Heart className="w-5 h-5" />
              {wishlistCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs w-4 h-4 rounded-full flex items-center justify-center font-bold">
                  {wishlistCount > 9 ? "9+" : wishlistCount}
                </span>
              )}
            </Link>

            {/* Keranjang */}
            <Link
              href="/keranjang"
              className="relative p-2 text-gray-600 hover:text-green-600 hover:bg-green-50 rounded-full"
              aria-label="Keranjang Belanja"
            >
              <ShoppingCart className="w-5 h-5" />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-green-500 text-white text-xs w-4 h-4 rounded-full flex items-center justify-center font-bold">
                  {cartCount > 9 ? "9+" : cartCount}
                </span>
              )}
            </Link>

            {/* Hamburger Menu (Mobile) */}
            <button
              className="md:hidden p-2 text-gray-600 hover:text-green-600"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              aria-label="Toggle menu"
            >
              {isMenuOpen ? (
                <X className="w-5 h-5" />
              ) : (
                <Menu className="w-5 h-5" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Menu Dropdown */}
        {isMenuOpen && (
          <div className="md:hidden py-3 border-t border-green-100">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`block px-4 py-3 text-sm font-medium rounded-lg mx-1 mb-1 ${
                  pathname === link.href
                    ? "text-green-700 bg-green-50"
                    : "text-gray-700 hover:bg-green-50 hover:text-green-700"
                }`}
                onClick={() => setIsMenuOpen(false)}
              >
                {link.label}
              </Link>
            ))}
          </div>
        )}
      </div>
    </nav>
  );
}
