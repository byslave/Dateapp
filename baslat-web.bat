@echo off
title Date? - Web (Tarayici)
cd /d "%~dp0"
set PATH=C:\Program Files\nodejs;%PATH%

echo.
echo  Date? tarayicida aciliyor...
echo  Biraz bekle, Chrome/Edge otomatik acilacak.
echo.

where node >nul 2>&1
if errorlevel 1 (
  echo  HATA: Node.js bulunamadi! Cursor'u yeniden baslat veya Node kur.
  pause
  exit /b 1
)

if not exist "node_modules" (
  call npm install
)

start "" "http://localhost:8081"
call npx expo start --web --port 8081

pause
