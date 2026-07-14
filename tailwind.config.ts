import type { Config } from "tailwindcss";

const config: Config = {
  // Menentukan file mana saja yang menggunakan Tailwind CSS
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      // Warna kustom ReWear.id: hijau pastel, putih, hitam
      colors: {
        primary: {
          50: "#f0fdf4",
          100: "#dcfce7",
          200: "#bbf7d0",
          300: "#86efac",
          400: "#4ade80",
          500: "#22c55e",
          600: "#16a34a",
          700: "#15803d",
          800: "#166534",
          900: "#14532d",
        },
        sage: {
          50: "#f8faf8",
          100: "#eef5ee",
          200: "#d4e8d4",
          300: "#aed0ae",
          400: "#7db87d",
          500: "#5a9e5a",
          600: "#448044",
          700: "#376637",
          800: "#2e522e",
          900: "#264426",
        },
      },
      // Font kustom
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};

export default config;
