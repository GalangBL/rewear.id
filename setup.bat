@echo off
:: ============================================
:: Setup Otomatis ReWear.id
:: Jalankan file ini sekali untuk setup project
:: Double-click atau ketik: setup.bat
:: ============================================

title ReWear.id - Setup Otomatis
color 0A

echo.
echo  =========================================
echo   ReWear.id - Setup Otomatis
echo   Thrift Fashion untuk Generasi Muda
echo  =========================================
echo.

:: Cek apakah Node.js tersedia
where node >nul 2>&1
if %errorlevel% neq 0 (
    color 0C
    echo  [ERROR] Node.js tidak ditemukan!
    echo.
    echo  Silakan download dan install Node.js dari:
    echo  https://nodejs.org
    echo.
    echo  Setelah install, jalankan setup.bat lagi.
    echo.
    pause
    exit /b 1
)

:: Tampilkan versi Node.js dan npm
for /f "tokens=*" %%i in ('node --version') do set NODE_VER=%%i
for /f "tokens=*" %%i in ('npm --version') do set NPM_VER=%%i
echo  Node.js : %NODE_VER%
echo  npm     : v%NPM_VER%
echo.

:: ============================================
:: LANGKAH 1 - Install Dependencies
:: ============================================
echo  [1/4] Menginstall dependencies...
echo  (Proses ini mungkin memakan waktu 1-3 menit)
echo  ----------------------------------------
call npm install
if %errorlevel% neq 0 (
    color 0C
    echo.
    echo  [ERROR] Gagal menginstall dependencies!
    echo  Pastikan koneksi internet aktif dan coba lagi.
    echo.
    pause
    exit /b 1
)
echo  [OK] Dependencies berhasil diinstall!
echo.

:: ============================================
:: LANGKAH 2 - Prisma Generate
:: ============================================
echo  [2/4] Membuat Prisma Client...
echo  ----------------------------------------
call npx prisma generate
if %errorlevel% neq 0 (
    color 0C
    echo.
    echo  [ERROR] Gagal menjalankan prisma generate!
    echo.
    pause
    exit /b 1
)
echo  [OK] Prisma Client berhasil dibuat!
echo.

:: ============================================
:: LANGKAH 3 - Prisma Migrate (Buat Database)
:: ============================================
echo  [3/4] Membuat database SQLite...
echo  ----------------------------------------
call npx prisma migrate dev --name init
if %errorlevel% neq 0 (
    color 0C
    echo.
    echo  [ERROR] Gagal membuat database!
    echo.
    pause
    exit /b 1
)
echo  [OK] Database SQLite berhasil dibuat!
echo.

:: ============================================
:: LANGKAH 4 - Seed Data Dummy
:: ============================================
echo  [4/4] Mengisi data dummy (13 produk thrift)...
echo  ----------------------------------------
call npx prisma db seed
if %errorlevel% neq 0 (
    color 0C
    echo.
    echo  [ERROR] Gagal mengisi data dummy!
    echo.
    pause
    exit /b 1
)
echo  [OK] Data dummy berhasil diisi!
echo.

:: ============================================
:: SELESAI - Tampilkan instruksi jalankan dev
:: ============================================
color 0A
echo  =========================================
echo   Setup Selesai! Project Siap Dijalankan
echo  =========================================
echo.
echo  Untuk menjalankan website, ketik perintah:
echo.
echo    npm run dev
echo.
echo  Lalu buka browser ke:
echo.
echo    http://localhost:3000
echo.
echo  Halaman yang tersedia:
echo    /           - Beranda
echo    /produk     - Daftar Produk
echo    /wishlist   - Wishlist
echo    /keranjang  - Keranjang Belanja
echo    /admin      - Dashboard Admin
echo.
echo  =========================================
echo.

:: Tanya apakah langsung mau jalankan dev server
set /p JALANKAN="Jalankan dev server sekarang? (y/n): "
if /i "%JALANKAN%"=="y" (
    echo.
    echo  Menjalankan npm run dev...
    echo  Tekan Ctrl+C untuk menghentikan server.
    echo.
    call npm run dev
)

pause
