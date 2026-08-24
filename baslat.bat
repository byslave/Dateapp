@echo off
title Date? - Expo
cd /d "%~dp0"
set PATH=C:\Program Files\nodejs;%PATH%

echo.
echo  Date? uygulamasi baslatiliyor...
echo.

where node >nul 2>&1
if errorlevel 1 (
  echo  HATA: Node.js bulunamadi!
  echo  https://nodejs.org adresinden LTS surumunu indir.
  pause
  exit /b 1
)

if not exist "node_modules" (
  echo  Ilk kurulum - paketler indiriliyor, biraz bekle...
  call npm install
)

echo.
echo  ========================================
echo   TELEFONDA GORMEK ICIN:
echo   1. Telefona "Expo Go" uygulamasini indir
echo   2. Telefon ve bilgisayar AYNI WiFi'da olsun
echo   3. Asagidaki QR kodu Expo Go ile tara
echo.
echo   TARAYICIDA GORMEK ICIN:
echo   Asagida "w" tusuna bas
echo  ========================================
echo.

call npx expo start

pause
