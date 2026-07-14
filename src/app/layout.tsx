// ============================================
// Root Layout - Tampilan dasar seluruh halaman
// ============================================

import type { Metadata } from "next";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

// Metadata untuk SEO
export const metadata: Metadata = {
  title: "ReWear.id - Thrift Fashion Berkualitas",
  description:
    "ReWear.id adalah toko fashion thrift terpercaya dengan koleksi pakaian pre-loved berkualitas. Belanja ramah lingkungan, harga terjangkau untuk mahasiswa dan generasi muda.",
  keywords: "thrift, fashion, preloved, second hand, pakaian murah, ReWear",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" suppressHydrationWarning>
      <body
        className="min-h-screen flex flex-col bg-white"
        suppressHydrationWarning
      >
        {/* Navbar selalu tampil di atas */}
        <Navbar />

        {/* Konten halaman */}
        <main className="flex-1">{children}</main>

        {/* Footer selalu tampil di bawah */}
        <Footer />
      </body>
    </html>
  );
}
