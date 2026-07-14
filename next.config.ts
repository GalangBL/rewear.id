import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* Konfigurasi Next.js untuk ReWear.id */
  images: {
    // Mengizinkan gambar dari domain eksternal (untuk placeholder)
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
      {
        protocol: "https",
        hostname: "via.placeholder.com",
      },
    ],
  },
};

export default nextConfig;
