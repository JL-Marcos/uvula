@echo off
title Montaje Uvula (cerrar para apagar)
cd /d "%~dp0"
if not exist "%~dp0sitio\montaje.html" (echo Primero descomprime el ZIP completo y abre este archivo desde esa carpeta. & pause & exit /b 1)
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0servidor.ps1" %*
if errorlevel 1 pause
