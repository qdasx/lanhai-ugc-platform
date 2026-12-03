@echo off
chcp 65001 >nul
title 澜海纵横 一键部署
echo ========================================
echo   澜海纵横 一键部署
echo ========================================
echo.
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0deploy.ps1"
pause