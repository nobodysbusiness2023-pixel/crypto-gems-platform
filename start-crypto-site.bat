@echo off
echo ========================================
echo Starting Crypto Gems on Port 3002
echo ========================================
echo.

REM Kill any existing process on port 3002
echo Checking for existing process on port 3002...
FOR /F "tokens=5" %%P IN ('netstat -ano ^| find ":3002"') DO taskkill /PID %%P /F >NUL 2>NUL

REM Navigate to web app directory
cd /d C:\Users\Selena\Desktop\crypto-gems-platform\apps\web

REM Start the production server on port 3002
echo Starting production server on port 3002...
set PORT=3002
start "Crypto Gems - Port 3002" cmd /k "pnpm start"

echo.
echo Server starting on http://localhost:3002
echo.
echo Starting Cloudflare Tunnel...
timeout /t 3 >NUL

REM Start Cloudflare tunnel
start "Cloudflare Tunnel - crypto.selenax.win" cmd /k "cloudflared tunnel --config %USERPROFILE%\.cloudflared\config.yml run crypto-gems"

echo.
echo ========================================
echo Crypto Gems Platform is now LIVE!
echo ========================================
echo Local: http://localhost:3002
echo Live: https://crypto.selenax.win
echo.
pause
