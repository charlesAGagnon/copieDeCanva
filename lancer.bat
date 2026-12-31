@echo off
title Atelier - Studio de Creation d'Affiches
cd /d "%~dp0"
python server.py
if errorlevel 1 (
  echo.
  echo Python n'a pas pu demarrer. Ouverture directe de index.html...
  start "" "index.html"
)
