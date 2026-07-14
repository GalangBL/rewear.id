// ============================================
// TypeScript Types untuk ReWear.id
// ============================================

// Tipe data Produk dengan relasi kategori
export type ProductWithCategory = {
  id: number;
  name: string;
  description: string;
  price: number;
  image: string;
  size: string;
  condition: string;
  stock: number;
  categoryId: number;
  category: {
    id: number;
    name: string;
  };
  createdAt: Date;
};

// Tipe data Kategori
export type Category = {
  id: number;
  name: string;
};

// Tipe data Item Wishlist dengan detail produk
export type WishlistItemWithProduct = {
  id: number;
  wishlistId: number;
  productId: number;
  product: ProductWithCategory;
};

// Tipe data Item Keranjang dengan detail produk
export type CartItemWithProduct = {
  id: number;
  cartId: number;
  productId: number;
  quantity: number;
  product: ProductWithCategory;
};

// Tipe data Keranjang dengan items
export type CartWithItems = {
  id: number;
  items: CartItemWithProduct[];
};
