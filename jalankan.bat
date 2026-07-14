@echo off
:: ============================================
:: Jalankan Dev Server ReWear.id
:: Gunakan ini setelah setup.bat dijalankan
:: ============================================

title ReWear.id - Dev Server
color 0A

echo.
echo  =========================================
echo   ReWear.id - Menjalankan Dev Server
echo  =========================================
echo.
echo  Server akan berjalan di:
echo  http://localhost:3000
echo.
echo  Tekan Ctrl+C untuk menghentikan server.
echo  =========================================
echo.

:: Cek apakah node_modules sudah ada
if not exist "node_modules" (
    color 0E
    echo  [INFO] node_modules belum ada.
    echo  Jalankan setup.bat terlebih dahulu!
    echo.
    pause
    exit /b 1
)

:: Cek apakah database sudah ada
if not exist "prisma\dev.db" (
    color 0E
    echo  [INFO] Database belum ada.
    echo  Jalankan setup.bat terlebih dahulu!
    echo.
    pause
    exit /b 1
)

call npm run dev
pause
