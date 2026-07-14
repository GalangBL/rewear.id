@echo off
:: ============================================
:: Reset Database ReWear.id
:: Gunakan ini jika ingin reset data ke awal
:: ============================================

title ReWear.id - Reset Database
color 0E

echo.
echo  =========================================
echo   ReWear.id - Reset Database
echo  =========================================
echo.
echo  PERINGATAN: Semua data akan dihapus dan
echo  diisi ulang dengan data dummy awal.
echo.

set /p KONFIRMASI="Lanjutkan reset database? (y/n): "
if /i not "%KONFIRMASI%"=="y" (
    echo  Dibatalkan.
    pause
    exit /b 0
)

echo.
echo  Menghapus dan membuat ulang database...
echo  ----------------------------------------

:: Hapus file database lama jika ada
if exist "prisma\dev.db" (
    del "prisma\dev.db"
    echo  [OK] File database lama dihapus
)
if exist "prisma\dev.db-journal" (
    del "prisma\dev.db-journal"
)

:: Jalankan migrasi ulang
call npx prisma migrate dev --name init
if %errorlevel% neq 0 (
    color 0C
    echo  [ERROR] Gagal membuat database!
    pause
    exit /b 1
)

:: Seed ulang data dummy
call npx prisma db seed
if %errorlevel% neq 0 (
    color 0C
    echo  [ERROR] Gagal mengisi data!
    pause
    exit /b 1
)

color 0A
echo.
echo  [OK] Database berhasil direset!
echo  Data dummy sudah diisi ulang.
echo.
pause
