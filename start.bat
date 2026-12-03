@echo off
chcp 65001 >nul
echo ================================
echo   澜海纵横 - 启动服务
echo ================================
echo.
cd /d "%~dp0server"
node app.js
pause
