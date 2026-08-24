@echo off
title Date? - GitHub'a Yukle
cd /d "%~dp0"
set PATH=C:\Program Files\Git\bin;C:\Program Files\Git\cmd;C:\Program Files\nodejs;%PATH%

where git >nul 2>&1
if errorlevel 1 (
  echo.
  echo  Git bulunamadi!
  echo  Once kur: https://git-scm.com/download/win
  echo  Sonra bu dosyayi tekrar calistir.
  echo.
  pause
  exit /b 1
)

echo.
echo  Date? projesi GitHub'a hazirlaniyor...
echo.

if not exist ".git" (
  git init -b main
)

git add -A
git status --short

echo.
set /p MSG="Commit mesaji (Enter = varsayilan): "
if "%MSG%"=="" set MSG=Date? app - guncel surum

git commit -m "%MSG%" 2>nul
if errorlevel 1 (
  echo  Degisiklik yok veya zaten commitli.
)

echo.
echo  GitHub repo URL'ini gir:
echo  Ornek: https://github.com/byslave/Dateapp.git
set /p REPO="Repo URL: "
if "%REPO%"=="" set REPO=https://github.com/byslave/Dateapp.git

git remote remove origin 2>nul
git remote add origin %REPO%

echo.
echo  Push ediliyor...
git push -u origin main
if errorlevel 1 (
  echo.
  echo  Push basarisiz. Token veya repo URL kontrol et.
  echo  GITHUB-YUKLEME.txt dosyasina bak.
) else (
  echo.
  echo  Basarili! Repoyu tarayicida ac.
  echo  Online site icin Vercel adimlarina gec (GITHUB-YUKLEME.txt)
)

pause
