@echo off
title Date? - Supabase Kurulum
cd /d "%~dp0"
set PATH=C:\Program Files\nodejs;%PATH%

echo.
echo  ========================================
echo   Date? Supabase Kurulum
echo  ========================================
echo.
echo  1) Tarayicida Supabase aciliyor...
start "" "https://supabase.com/dashboard/new/new-project"

echo.
echo  2) Proje olustur (date-app, Frankfurt, sifre kaydet)
echo.
echo  3) SQL Editor ac:
start "" "https://supabase.com/dashboard/project/_/sql/new"

echo.
echo  4) Asagidaki dosyayi SQL Editor'e yapistir ve RUN:
echo     supabase\setup.sql
echo.
echo  5) Settings - API sayfasini ac:
start "" "https://supabase.com/dashboard/project/_/settings/api"

echo.
set /p SUPABASE_URL="Project URL yapistir (https://xxx.supabase.co): "
set /p SUPABASE_KEY="anon public key yapistir (eyJ...): "

if "%SUPABASE_URL%"=="" (
  echo URL bos - cikiliyor.
  pause
  exit /b 1
)

(
echo EXPO_PUBLIC_SUPABASE_URL=%SUPABASE_URL%
echo EXPO_PUBLIC_SUPABASE_ANON_KEY=%SUPABASE_KEY%
) > .env

echo.
echo  .env olusturuldu!
echo  Simdi lib\mockData.ts icinde DEMO_MODE = false yap.
echo.
pause
