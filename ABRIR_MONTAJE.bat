@echo off
title Montaje Uvula (cerrar para apagar)
cd /d "%~dp0sandbox"
set "PY=%LOCALAPPDATA%\Programs\Python\Python314\python.exe"
if not exist "%PY%" set "PY=%LOCALAPPDATA%\Programs\Python\Python312\python.exe"
if not exist "%PY%" set "PY=python"
start "" /min cmd /c "ping -n 3 127.0.0.1 >nul & start "" http://127.0.0.1:8801/montaje.html"
"%PY%" servidor.py 8801
echo.
echo Si dice que el puerto esta ocupado, el montaje ya estaba abierto: usa la pagina que se abrio.
pause
