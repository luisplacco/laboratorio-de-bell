@echo off
setlocal
cd /d "%~dp0"
if not exist "dist\bell.html" (
  node web\build.mjs
  if errorlevel 1 (
    echo Instale Node.js 20 ou superior para gerar o laboratorio.
    pause
    exit /b 1
  )
)
start "" "%~dp0dist\bell.html"
