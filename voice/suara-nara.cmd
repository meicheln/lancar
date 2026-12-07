@echo off
rem Suara Nara buat Lancar. Biarin jendela ini kebuka selama belajar.
cd /d "%~dp0"
if not exist node_modules call npm install --no-audit --no-fund
node server.mjs
