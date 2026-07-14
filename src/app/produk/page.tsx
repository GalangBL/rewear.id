"use client";

// ============================================
// Halaman Daftar Produk
// Fitur: Search, Filter Kategori, Grid Produk
// ============================================

import { useState, useEffect, useCallback } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Search, SlidersHorizontal, X } from "lucide-react";
import ProductCard from "@/components/ProductCard";
import Toast from "@/components/Toast";
import { ProductWithCategory, Category } from "@/types";

export default function ProdukPage() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const [products, setProducts] = useState<ProductWithCategory[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [wishlistIds, setWishlistIds] = useState<Set<number>>(new Set());
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState<{
    message: string;
    type: "success" | "error";
  } | null>(null);

  // State filter dan search
  const [searchQuery, setSearchQuery] = useState(
    searchParams.get("search") || ""
  );
  const [selectedCategory, setSelectedCategory] = useState(
    searchParams.get("categoryId") || ""
  );

  const showToast = useCallback((message: string, type: "success" | "error") => {
    setToast({ message, type });
  }, []);

  // Fungsi untuk fetch produk dengan parameter filter
  const fetchProducts = useCallback(async (search: string, categoryId: string) => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.set("search", search);
      if (categoryId) params.set("categoryId", categoryId);

      const res = await fetch(`/api/products?${params.toString()}`);
      const data = await res.json();
      setProducts(data);
    } catch (error) {
      console.error("Error mengambil produk:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  // Ambil data awal
  useEffect(() => {
    const fetchInitialData = async () => {
      try {
        const [categoriesRes, wishlistRes] = await Promise.all([
          fetch("/api/categories"),
          fetch("/api/wishlist"),
        ]);
        const categoriesData = await categoriesRes.json();
        const wishlistData = await wishlistRes.json();
        setCategories(categoriesData);
        const ids = new Set<number>(
          wishlistData.map((item: { productId: number }) => item.productId)
        );
        setWishlistIds(ids);
      } catch (error) {
        console.error("Error:", error);
      }
    };
    fetchInitialData();
  }, []);

  // Fetch produk saat filter berubah
  useEffect(() => {
    fetchProducts(searchQuery, selectedCategory);
  }, [searchQuery, selectedCategory, fetchProducts]);

  // Handler: submit form search
  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    router.push(
      `/produk?${searchQuery ? `search=${searchQuery}&` : ""}${selectedCategory ? `categoryId=${selectedCategory}` : ""}`
    );
  };

  // Handler: pilih kategori
  const handleCategoryChange = (categoryId: string) => {
    setSelectedCategory(categoryId === selectedCategory ? "" : categoryId);
  };

  // Handler: reset filter
  const handleReset = () => {
    setSearchQuery("");
    setSelectedCategory("");
  };

  // Handler: tambah ke keranjang
  const handleAddToCart = async (productId: number) => {
    try {
      const res = await fetch("/api/cart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId }),
      });
      if (res.ok) {
        showToast("Produk ditambahkan ke keranjang!", "success");
      } else {
        showToast("Gagal menambahkan ke keranjang", "error");
      }
    } catch {
      showToast("Terjadi kesalahan", "error");
    }
  };

  // Handler: toggle wishlist
  const handleToggleWishlist = async (productId: number) => {
    if (wishlistIds.has(productId)) {
      try {
        const res = await fetch("/api/wishlist");
        const items = await res.json();
        const item = items.find(
          (i: { productId: number; id: number }) => i.productId === productId
        );
        if (item) {
          await fetch(`/api/wishlist/${item.id}`, { method: "DELETE" });
          setWishlistIds((prev) => {
            const next = new Set(prev);
            next.delete(productId);
            return next;
          });
          showToast("Dihapus dari wishlist", "success");
        }
      } catch {
        showToast("Gagal menghapus dari wishlist", "error");
      }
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
      } catch {
        showToast("Terjadi kesalahan", "error");
      }
    }
  };

  const hasFilter = searchQuery || selectedCategory;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header Halaman */}
      <div className="bg-white border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mb-6">
            Semua Produk
          </h1>

          {/* Search Bar */}
          <form onSubmit={handleSearch} className="flex gap-3 mb-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari kaos, kemeja, jaket..."
                className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
              />
            </div>
            <button
              type="submit"
              className="bg-green-500 hover:bg-green-600 text-white px-5 py-2.5 rounded-xl text-sm font-medium transition-colors"
            >
              Cari
            </button>
          </form>

          {/* Filter Kategori */}
          <div className="flex items-center gap-2 flex-wrap">
            <span className="flex items-center gap-1 text-xs text-gray-500 mr-1">
              <SlidersHorizontal className="w-3 h-3" />
              Filter:
            </span>

            {/* Tombol "Semua" */}
            <button
              onClick={() => setSelectedCategory("")}
              className={`text-xs px-3 py-1.5 rounded-full font-medium transition-colors border ${
                !selectedCategory
                  ? "bg-green-500 text-white border-green-500"
                  : "bg-white text-gray-600 border-gray-200 hover:border-green-300"
              }`}
            >
              Semua
            </button>

            {/* Tombol per Kategori */}
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => handleCategoryChange(cat.id.toString())}
                className={`text-xs px-3 py-1.5 rounded-full font-medium transition-colors border ${
                  selectedCategory === cat.id.toString()
                    ? "bg-green-500 text-white border-green-500"
                    : "bg-white text-gray-600 border-gray-200 hover:border-green-300"
                }`}
              >
                {cat.name}
              </button>
            ))}

            {/* Tombol Reset Filter */}
            {hasFilter && (
              <button
                onClick={handleReset}
                className="flex items-center gap-1 text-xs text-red-500 hover:text-red-600 ml-2"
              >
                <X className="w-3 h-3" /> Reset
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Grid Produk */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Info jumlah produk */}
        {!loading && (
          <p className="text-sm text-gray-500 mb-5">
            Menampilkan{" "}
            <span className="font-semibold text-gray-900">{products.length}</span>{" "}
            produk
            {searchQuery && (
              <>
                {" "}
                untuk &quot;<span className="text-green-600">{searchQuery}</span>&quot;
              </>
            )}
          </p>
        )}

        {loading ? (
          // Skeleton loading
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="bg-white rounded-2xl overflow-hidden">
                <div className="aspect-square bg-gray-100 animate-pulse"></div>
                <div className="p-4 space-y-2">
                  <div className="h-3 bg-gray-100 rounded animate-pulse w-1/3"></div>
                  <div className="h-4 bg-gray-100 rounded animate-pulse w-full"></div>
                  <div className="h-4 bg-gray-100 rounded animate-pulse w-2/3"></div>
                  <div className="h-8 bg-gray-100 rounded animate-pulse mt-2"></div>
                </div>
              </div>
            ))}
          </div>
        ) : products.length === 0 ? (
          // Tampilan kosong
          <div className="text-center py-20">
            <p className="text-5xl mb-4">🔍</p>
            <h3 className="text-lg font-semibold text-gray-700 mb-2">
              Produk Tidak Ditemukan
            </h3>
            <p className="text-gray-500 text-sm mb-6">
              Coba kata kunci lain atau hapus filter kategori
            </p>
            <button
              onClick={handleReset}
              className="bg-green-500 text-white px-6 py-2.5 rounded-xl text-sm font-medium hover:bg-green-600"
            >
              Lihat Semua Produk
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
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
