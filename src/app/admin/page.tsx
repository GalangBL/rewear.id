"use client";

// ============================================
// Halaman Dashboard Admin ReWear.id
// Fitur: Kelola Produk (CRUD) + Kelola Kategori + Pesanan
// ============================================

import { useState, useEffect, useCallback } from "react";
import Image from "next/image";
import {
  Plus,
  Pencil,
  Trash2,
  Package,
  Tag,
  X,
  ChevronDown,
  ClipboardList,
  MapPin,
  Phone,
  Truck,
  User,
} from "lucide-react";
import Toast from "@/components/Toast";
import { ProductWithCategory, Category } from "@/types";

// Format harga ke Rupiah
function formatHarga(harga: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(harga);
}

// Tipe data pesanan
type Order = {
  id: number;
  nomorPesanan: string;
  nama: string;
  telepon: string;
  alamat: string;
  kota: string;
  kodePos: string;
  catatan: string;
  metodePengiriman: string;
  totalHarga: number;
  ongkir: number;
  status: string;
  items: Array<{
    productName: string;
    quantity: number;
    price: number;
  }>;
  createdAt: string;
};

// Warna badge status pesanan
function getStatusColor(status: string): string {
  switch (status) {
    case "pending": return "bg-yellow-100 text-yellow-700";
    case "diproses": return "bg-blue-100 text-blue-700";
    case "dikirim": return "bg-purple-100 text-purple-700";
    case "selesai": return "bg-green-100 text-green-700";
    default: return "bg-gray-100 text-gray-700";
  }
}

// Label status
function getStatusLabel(status: string): string {
  switch (status) {
    case "pending": return "Menunggu";
    case "diproses": return "Diproses";
    case "dikirim": return "Dikirim";
    case "selesai": return "Selesai";
    default: return status;
  }
}
// Nilai awal form produk (kosong)
const emptyProductForm = {
  name: "",
  description: "",
  price: "",
  image: "",
  size: "",
  condition: "Baik",
  stock: "1",
  categoryId: "",
};

export default function AdminPage() {
  const [products, setProducts] = useState<ProductWithCategory[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"products" | "categories" | "orders">("products");
  const [orders, setOrders] = useState<Order[]>([]);

  // State modal form produk
  const [showProductForm, setShowProductForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState<ProductWithCategory | null>(null);
  const [productForm, setProductForm] = useState(emptyProductForm);

  // State form kategori baru
  const [newCategoryName, setNewCategoryName] = useState("");

  // Toast notifikasi
  const [toast, setToast] = useState<{
    message: string;
    type: "success" | "error";
  } | null>(null);

  const showToast = useCallback((message: string, type: "success" | "error") => {
    setToast({ message, type });
  }, []);

  // Ambil semua data
  const fetchData = useCallback(async () => {
    try {
      const [productsRes, categoriesRes, ordersRes] = await Promise.all([
        fetch("/api/products"),
        fetch("/api/categories"),
        fetch("/api/orders"),
      ]);
      const productsData = await productsRes.json();
      const categoriesData = await categoriesRes.json();
      const ordersData = await ordersRes.json();
      setProducts(productsData);
      setCategories(categoriesData);
      setOrders(ordersData);
    } catch (error) {
      console.error("Error:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Buka form untuk tambah produk baru
  const handleAddProduct = () => {
    setEditingProduct(null);
    setProductForm(emptyProductForm);
    setShowProductForm(true);
  };

  // Buka form untuk edit produk
  const handleEditProduct = (product: ProductWithCategory) => {
    setEditingProduct(product);
    setProductForm({
      name: product.name,
      description: product.description,
      price: product.price.toString(),
      image: product.image,
      size: product.size,
      condition: product.condition,
      stock: product.stock.toString(),
      categoryId: product.categoryId.toString(),
    });
    setShowProductForm(true);
  };

  // Submit form produk (tambah atau edit)
  const handleSubmitProduct = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const url = editingProduct
        ? `/api/products/${editingProduct.id}`
        : "/api/products";
      const method = editingProduct ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(productForm),
      });

      if (res.ok) {
        showToast(
          editingProduct
            ? "Produk berhasil diperbarui!"
            : "Produk berhasil ditambahkan!",
          "success"
        );
        setShowProductForm(false);
        fetchData();
      } else {
        const data = await res.json();
        showToast(data.error || "Gagal menyimpan produk", "error");
      }
    } catch {
      showToast("Terjadi kesalahan", "error");
    }
  };

  // Hapus produk
  const handleDeleteProduct = async (productId: number, productName: string) => {
    if (!confirm(`Hapus produk "${productName}"? Tindakan ini tidak dapat dibatalkan.`)) {
      return;
    }

    try {
      const res = await fetch(`/api/products/${productId}`, { method: "DELETE" });
      if (res.ok) {
        showToast("Produk berhasil dihapus", "success");
        fetchData();
      } else {
        showToast("Gagal menghapus produk", "error");
      }
    } catch {
      showToast("Terjadi kesalahan", "error");
    }
  };

  // Tambah kategori baru
  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCategoryName.trim()) return;

    try {
      const res = await fetch("/api/categories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: newCategoryName }),
      });

      if (res.ok) {
        showToast("Kategori berhasil ditambahkan!", "success");
        setNewCategoryName("");
        fetchData();
      } else {
        const data = await res.json();
        showToast(data.error || "Gagal menambah kategori", "error");
      }
    } catch {
      showToast("Terjadi kesalahan", "error");
    }
  };

  // Hapus kategori
  const handleDeleteCategory = async (categoryId: number, categoryName: string) => {
    if (!confirm(`Hapus kategori "${categoryName}"?`)) return;

    try {
      const res = await fetch(`/api/categories/${categoryId}`, {
        method: "DELETE",
      });
      if (res.ok) {
        showToast("Kategori berhasil dihapus", "success");
        fetchData();
      } else {
        const data = await res.json();
        showToast(data.error || "Gagal menghapus kategori", "error");
      }
    } catch {
      showToast("Terjadi kesalahan", "error");
    }
  };

  // Update status pesanan
  const handleUpdateOrderStatus = async (orderId: number, status: string) => {
    try {
      const res = await fetch(`/api/orders/${orderId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (res.ok) {
        showToast("Status pesanan diperbarui!", "success");
        fetchData();
      }
    } catch {
      showToast("Gagal update status", "error");
    }
  };
  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header Admin */}
        <div className="mb-8">
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900">
            Dashboard Admin
          </h1>
          <p className="text-gray-500 text-sm mt-1">
            Kelola produk dan kategori ReWear.id
          </p>
        </div>

        {/* Statistik Cepat */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {[
            { label: "Total Produk", value: products.length, icon: "👕", color: "bg-green-50 border-green-200" },
            { label: "Total Kategori", value: categories.length, icon: "🏷️", color: "bg-blue-50 border-blue-200" },
            {
              label: "Pesanan Masuk",
              value: orders.length,
              icon: "📦",
              color: "bg-purple-50 border-purple-200",
            },
            {
              label: "Produk Aktif",
              value: products.filter((p) => p.stock > 0).length,
              icon: "✅",
              color: "bg-emerald-50 border-emerald-200",
            },
          ].map((stat) => (
            <div
              key={stat.label}
              className={`${stat.color} border rounded-2xl p-4`}
            >
              <p className="text-2xl mb-1">{stat.icon}</p>
              <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
              <p className="text-xs text-gray-500">{stat.label}</p>
            </div>
          ))}
        </div>

        {/* Tab Navigasi */}
        <div className="flex gap-2 mb-6 border-b border-gray-200">
          <button
            onClick={() => setActiveTab("products")}
            className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium border-b-2 transition-colors ${
              activeTab === "products"
                ? "text-green-600 border-green-500"
                : "text-gray-500 border-transparent hover:text-gray-700"
            }`}
          >
            <Package className="w-4 h-4" />
            Produk
          </button>
          <button
            onClick={() => setActiveTab("categories")}
            className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium border-b-2 transition-colors ${
              activeTab === "categories"
                ? "text-green-600 border-green-500"
                : "text-gray-500 border-transparent hover:text-gray-700"
            }`}
          >
            <Tag className="w-4 h-4" />
            Kategori
          </button>
          <button
            onClick={() => setActiveTab("orders")}
            className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium border-b-2 transition-colors ${
              activeTab === "orders"
                ? "text-green-600 border-green-500"
                : "text-gray-500 border-transparent hover:text-gray-700"
            }`}
          >
            <ClipboardList className="w-4 h-4" />
            Pesanan
            {orders.filter((o) => o.status === "pending").length > 0 && (
              <span className="bg-red-500 text-white text-xs rounded-full w-4 h-4 flex items-center justify-center">
                {orders.filter((o) => o.status === "pending").length}
              </span>
            )}
          </button>
        </div>

        {/* ============================================
            TAB PRODUK
            ============================================ */}
        {activeTab === "products" && (
          <div>
            {/* Tombol Tambah Produk */}
            <div className="flex justify-end mb-4">
              <button
                onClick={handleAddProduct}
                className="flex items-center gap-2 bg-green-500 hover:bg-green-600 text-white text-sm font-medium px-4 py-2.5 rounded-xl transition-colors"
              >
                <Plus className="w-4 h-4" />
                Tambah Produk
              </button>
            </div>

            {/* Tabel Produk */}
            {loading ? (
              <div className="space-y-3">
                {Array.from({ length: 5 }).map((_, i) => (
                  <div key={i} className="bg-white rounded-xl p-4 animate-pulse h-16"></div>
                ))}
              </div>
            ) : (
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="bg-gray-50 border-b border-gray-100">
                        <th className="text-left px-4 py-3 font-semibold text-gray-600">
                          Produk
                        </th>
                        <th className="text-left px-4 py-3 font-semibold text-gray-600 hidden md:table-cell">
                          Kategori
                        </th>
                        <th className="text-left px-4 py-3 font-semibold text-gray-600">
                          Harga
                        </th>
                        <th className="text-left px-4 py-3 font-semibold text-gray-600 hidden sm:table-cell">
                          Stok
                        </th>
                        <th className="text-right px-4 py-3 font-semibold text-gray-600">
                          Aksi
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                      {products.map((product) => (
                        <tr key={product.id} className="hover:bg-gray-50">
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-3">
                              <div className="relative w-10 h-10 rounded-lg overflow-hidden bg-gray-100 flex-shrink-0">
                                <Image
                                  src={product.image}
                                  alt={product.name}
                                  fill
                                  className="object-cover"
                                  sizes="40px"
                                />
                              </div>
                              <div>
                                <p className="font-medium text-gray-900 line-clamp-1 max-w-[200px]">
                                  {product.name}
                                </p>
                                <p className="text-xs text-gray-400">
                                  {product.size} · {product.condition}
                                </p>
                              </div>
                            </div>
                          </td>
                          <td className="px-4 py-3 text-gray-600 hidden md:table-cell">
                            {product.category.name}
                          </td>
                          <td className="px-4 py-3 font-semibold text-green-600">
                            {formatHarga(product.price)}
                          </td>
                          <td className="px-4 py-3 hidden sm:table-cell">
                            <span
                              className={`text-xs px-2 py-1 rounded-full font-medium ${
                                product.stock === 0
                                  ? "bg-red-100 text-red-600"
                                  : "bg-green-100 text-green-700"
                              }`}
                            >
                              {product.stock === 0 ? "Habis" : product.stock}
                            </span>
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex items-center justify-end gap-2">
                              <button
                                onClick={() => handleEditProduct(product)}
                                className="p-1.5 text-blue-500 hover:bg-blue-50 rounded-lg transition-colors"
                                aria-label="Edit produk"
                              >
                                <Pencil className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() =>
                                  handleDeleteProduct(product.id, product.name)
                                }
                                className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                                aria-label="Hapus produk"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {products.length === 0 && (
                  <div className="text-center py-12 text-gray-400">
                    <Package className="w-10 h-10 mx-auto mb-2 opacity-30" />
                    <p>Belum ada produk</p>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* ============================================
            TAB KATEGORI
            ============================================ */}
        {activeTab === "categories" && (          <div className="grid md:grid-cols-2 gap-6">
            {/* Form Tambah Kategori */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
              <h2 className="font-bold text-gray-900 mb-4">Tambah Kategori Baru</h2>
              <form onSubmit={handleAddCategory} className="flex gap-3">
                <input
                  type="text"
                  value={newCategoryName}
                  onChange={(e) => setNewCategoryName(e.target.value)}
                  placeholder="Nama kategori (contoh: Rok)"
                  className="flex-1 border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
                />
                <button
                  type="submit"
                  className="bg-green-500 hover:bg-green-600 text-white px-4 py-2.5 rounded-xl text-sm font-medium transition-colors"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </form>
            </div>

            {/* Daftar Kategori */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
              <h2 className="font-bold text-gray-900 mb-4">
                Daftar Kategori ({categories.length})
              </h2>
              <div className="space-y-2">
                {categories.map((cat) => {
                  const productCount = products.filter(
                    (p) => p.categoryId === cat.id
                  ).length;
                  return (
                    <div
                      key={cat.id}
                      className="flex items-center justify-between p-3 bg-gray-50 rounded-xl"
                    >
                      <div>
                        <span className="font-medium text-gray-800 text-sm">
                          {cat.name}
                        </span>
                        <span className="text-xs text-gray-400 ml-2">
                          ({productCount} produk)
                        </span>
                      </div>
                      <button
                        onClick={() =>
                          handleDeleteCategory(cat.id, cat.name)
                        }
                        disabled={productCount > 0}
                        className="p-1.5 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                        title={
                          productCount > 0
                            ? "Tidak bisa dihapus karena masih ada produk"
                            : "Hapus kategori"
                        }
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* ============================================
            TAB PESANAN
            ============================================ */}
        {activeTab === "orders" && (
          <div>
            {orders.length === 0 ? (
              <div className="text-center py-20 bg-white rounded-2xl shadow-sm">
                <ClipboardList className="w-12 h-12 text-gray-200 mx-auto mb-3" />
                <p className="text-gray-500">Belum ada pesanan masuk</p>
              </div>
            ) : (
              <div className="space-y-4">
                {orders.map((order) => (
                  <div
                    key={order.id}
                    className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5"
                  >
                    {/* Header pesanan */}
                    <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
                      <div>
                        <p className="font-bold text-gray-900 text-sm">
                          {order.nomorPesanan}
                        </p>
                        <p className="text-xs text-gray-400 mt-0.5">
                          {new Date(order.createdAt).toLocaleDateString("id-ID", {
                            day: "numeric",
                            month: "long",
                            year: "numeric",
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        {/* Badge status */}
                        <span className={`text-xs font-medium px-3 py-1 rounded-full ${getStatusColor(order.status)}`}>
                          {getStatusLabel(order.status)}
                        </span>
                        {/* Dropdown update status */}
                        <select
                          value={order.status}
                          onChange={(e) => handleUpdateOrderStatus(order.id, e.target.value)}
                          className="text-xs border border-gray-200 rounded-lg px-2 py-1.5 focus:outline-none focus:ring-1 focus:ring-green-500"
                        >
                          <option value="pending">Menunggu</option>
                          <option value="diproses">Diproses</option>
                          <option value="dikirim">Dikirim</option>
                          <option value="selesai">Selesai</option>
                        </select>
                      </div>
                    </div>

                    <div className="grid sm:grid-cols-2 gap-4 text-sm">
                      {/* Info penerima */}
                      <div className="space-y-1.5">
                        <div className="flex items-center gap-2 text-gray-700">
                          <User className="w-3.5 h-3.5 text-gray-400 flex-shrink-0" />
                          <span className="font-medium">{order.nama}</span>
                        </div>
                        <div className="flex items-center gap-2 text-gray-600">
                          <Phone className="w-3.5 h-3.5 text-gray-400 flex-shrink-0" />
                          <span>{order.telepon}</span>
                        </div>
                        <div className="flex items-start gap-2 text-gray-600">
                          <MapPin className="w-3.5 h-3.5 text-gray-400 flex-shrink-0 mt-0.5" />
                          <span className="text-xs leading-relaxed">
                            {order.alamat}, {order.kota} {order.kodePos}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 text-gray-600">
                          <Truck className="w-3.5 h-3.5 text-gray-400 flex-shrink-0" />
                          <span className="capitalize">{order.metodePengiriman}</span>
                          {order.ongkir === 0 && (
                            <span className="text-xs text-green-600 font-medium">(Gratis)</span>
                          )}
                        </div>
                      </div>

                      {/* Item pesanan */}
                      <div>
                        <p className="text-xs font-medium text-gray-500 mb-2">Item Pesanan:</p>
                        <div className="space-y-1">
                          {order.items.map((item, idx) => (
                            <div key={idx} className="flex justify-between text-xs">
                              <span className="text-gray-700 truncate flex-1 mr-2">
                                {item.productName} ×{item.quantity}
                              </span>
                              <span className="text-gray-600 flex-shrink-0">
                                {formatHarga(item.price * item.quantity)}
                              </span>
                            </div>
                          ))}
                        </div>
                        <div className="border-t border-gray-100 mt-2 pt-2 flex justify-between font-bold text-sm">
                          <span className="text-gray-700">Total</span>
                          <span className="text-green-600">{formatHarga(order.totalHarga)}</span>
                        </div>
                      </div>
                    </div>

                    {/* Catatan */}
                    {order.catatan && (
                      <div className="mt-3 pt-3 border-t border-gray-100">
                        <p className="text-xs text-gray-500">
                          📝 Catatan: <span className="text-gray-700">{order.catatan}</span>
                        </p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* ============================================
          MODAL FORM PRODUK (Tambah / Edit)
          ============================================ */}
      {showProductForm && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            {/* Header Modal */}
            <div className="flex items-center justify-between p-5 border-b border-gray-100">
              <h2 className="font-bold text-gray-900">
                {editingProduct ? "Edit Produk" : "Tambah Produk Baru"}
              </h2>
              <button
                onClick={() => setShowProductForm(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmitProduct} className="p-5 space-y-4">
              {/* Nama Produk */}
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  Nama Produk *
                </label>
                <input
                  type="text"
                  required
                  value={productForm.name}
                  onChange={(e) =>
                    setProductForm({ ...productForm, name: e.target.value })
                  }
                  placeholder="Contoh: Kaos Vintage Band"
                  className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
                />
              </div>

              {/* Deskripsi */}
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  Deskripsi *
                </label>
                <textarea
                  required
                  rows={3}
                  value={productForm.description}
                  onChange={(e) =>
                    setProductForm({
                      ...productForm,
                      description: e.target.value,
                    })
                  }
                  placeholder="Deskripsikan kondisi, bahan, dan detail produk..."
                  className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 resize-none"
                />
              </div>

              {/* Baris: Harga & Stok */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    Harga (Rp) *
                  </label>
                  <input
                    type="number"
                    required
                    min="0"
                    value={productForm.price}
                    onChange={(e) =>
                      setProductForm({ ...productForm, price: e.target.value })
                    }
                    placeholder="85000"
                    className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    Stok *
                  </label>
                  <input
                    type="number"
                    required
                    min="0"
                    value={productForm.stock}
                    onChange={(e) =>
                      setProductForm({ ...productForm, stock: e.target.value })
                    }
                    className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
                  />
                </div>
              </div>

              {/* URL Gambar */}
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  URL Gambar *
                </label>
                <input
                  type="url"
                  required
                  value={productForm.image}
                  onChange={(e) =>
                    setProductForm({ ...productForm, image: e.target.value })
                  }
                  placeholder="https://images.unsplash.com/..."
                  className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
                />
              </div>

              {/* Baris: Ukuran & Kondisi & Kategori */}
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    Ukuran *
                  </label>
                  <input
                    type="text"
                    required
                    value={productForm.size}
                    onChange={(e) =>
                      setProductForm({ ...productForm, size: e.target.value })
                    }
                    placeholder="M, L, 30, dll"
                    className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    Kondisi *
                  </label>
                  <div className="relative">
                    <select
                      required
                      value={productForm.condition}
                      onChange={(e) =>
                        setProductForm({
                          ...productForm,
                          condition: e.target.value,
                        })
                      }
                      className="w-full appearance-none border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
                    >
                      <option>Baru</option>
                      <option>Sangat Baik</option>
                      <option>Baik</option>
                      <option>Cukup</option>
                    </select>
                    <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-3 h-3 text-gray-400 pointer-events-none" />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    Kategori *
                  </label>
                  <div className="relative">
                    <select
                      required
                      value={productForm.categoryId}
                      onChange={(e) =>
                        setProductForm({
                          ...productForm,
                          categoryId: e.target.value,
                        })
                      }
                      className="w-full appearance-none border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
                    >
                      <option value="">Pilih...</option>
                      {categories.map((cat) => (
                        <option key={cat.id} value={cat.id}>
                          {cat.name}
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-3 h-3 text-gray-400 pointer-events-none" />
                  </div>
                </div>
              </div>

              {/* Tombol Submit */}
              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowProductForm(false)}
                  className="flex-1 border border-gray-200 text-gray-600 hover:bg-gray-50 font-medium py-2.5 rounded-xl text-sm transition-colors"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-green-500 hover:bg-green-600 text-white font-medium py-2.5 rounded-xl text-sm transition-colors"
                >
                  {editingProduct ? "Simpan Perubahan" : "Tambah Produk"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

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
