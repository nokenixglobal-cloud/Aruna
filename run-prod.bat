@echo off
title ARUNA PLATFORM - PRODUCTION MODE

echo ===============================
echo STARTING PRODUCTION
echo ===============================

REM 1. Apply NGINX production config
echo Loading NGINX Production Config...
copy /Y "C:\nginx\conf\nginx.prod.conf" "C:\nginx\conf\nginx.conf" >nul
start "" "C:\nginx\nginx.exe" -s reload

REM 2. Start Backend
echo Starting Backend Production...
start wt -w 0 new-tab --title "API PROD" -d "D:\aruna\apps\api" powershell -NoExit -Command "npm run start:prod"

REM 3. Start Frontend (tanpa build)
echo Starting Frontend Production...
start wt -w 0 new-tab --title "WEB PROD" -d "D:\aruna\apps\web" powershell -NoExit -Command "npm start"

echo.
echo PRODUCTION IS READY!
echo URL: http://aruna.test
echo Backend: http://aruna.test/api
echo.
pause
exit
