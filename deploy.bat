@echo off
echo ========================================
echo Crypto Gems Platform - VPS Deployment
echo ========================================
echo.

REM Commit current changes
echo [Step 1/3] Committing production-ready changes...
git add .
git commit -m "Production build ready for VPS deployment"

REM Create GitHub repo and push (user will need to create repo first)
echo.
echo [Step 2/3] Pushing to GitHub...
echo Please create a GitHub repo named 'crypto-gems-platform' if not exists
echo.
git branch -M main
git remote add origin https://github.com/SeleenaGUB/crypto-gems-platform.git 2>nul
git push -u origin main

echo.
echo [Step 3/3] Code pushed to GitHub successfully!
echo.
echo Next: Clone on VPS with:
echo   git clone https://github.com/SeleenaGUB/crypto-gems-platform.git /var/www/crypto-selenax
echo   cd /var/www/crypto-selenax
echo   npm install -g pnpm
echo   pnpm install
echo   pnpm build
echo.
pause
