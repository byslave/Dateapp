@echo off
title Date? - Expo Go (Tunnel - her yerden)
cd /d "%~dp0"
set PATH=C:\Program Files\nodejs;%PATH%

echo.
echo  ========================================
echo   Date? - Expo Go TUNNEL modu
echo  ========================================
echo.
echo  - Ayni Wi-Fi SART DEGIL (mobil veri de olur)
echo  - Telefona Expo Go kur (SDK 54)
echo  - Asagidaki QR kodu tara
echo.
echo  NOT: Bu pencere acik kalmali (PC acik)
echo.
echo  Ilk seferde Expo hesabi isteyebilir:
echo  https://expo.dev/signup (ucretsiz)
echo.

where node >nul 2>&1
if errorlevel 1 (
  echo HATA: Node.js yok!
  pause
  exit /b 1
)

if not exist "node_modules" call npm install

call npx expo start --tunnel --clear

pause
