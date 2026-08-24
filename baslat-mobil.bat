@echo off
title Date? - Mobil (QR kod)
cd /d "%~dp0"
set PATH=C:\Program Files\nodejs;%PATH%

echo.
echo  ========================================
echo   Date? - Telefondan ac
echo  ========================================
echo.
echo  1) Telefona Expo Go kur
echo  2) Asagidaki QR kodu tara
echo.
echo  QR cikmazsa Expo Go icinde manuel gir:
echo  exp://192.168.1.6:8081
echo.
echo  Tarayicidan (web): http://192.168.1.6:8081
echo     (w tusuna bas = web acilir)
echo.
echo  Farkli Wi-Fi / mobil veri icin:
echo  npx expo start --tunnel
echo.
echo  ========================================
echo.

call npx expo start --host lan --port 8081

pause
