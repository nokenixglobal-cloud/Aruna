@echo off
title ARUNA PLATFORM - DEVELOPMENT MODE

echo ===============================
echo STARTING DEVELOPMENT ENVIRONMENT
echo ===============================

REM -------------------------------
REM 1. START NGINX (DEV CONFIG)
REM -------------------------------
echo Starting NGINX (DEV MODE)...
copy /Y "C:\nginx\conf\nginx.dev.conf" "C:\nginx\conf\nginx.conf" >nul
start "" "C:\nginx\nginx.exe" -s reload

REM -------------------------------
REM 2. START BACKEND (NestJS)
REM -------------------------------
echo Starting Backend (NestJS DEV)...
start wt -w 0 new-tab --title "API DEV" -d "D:\development\aruna\apps\api" powershell -NoExit -Command "npm run start:dev"

REM -------------------------------
REM 3. START FRONTEND (Next.js)
REM -------------------------------
echo Starting Frontend (NextJS DEV)...
start wt -w 0 new-tab --title "WEB DEV" -d "D:\development\aruna\apps\web" powershell -NoExit -Command "npm run dev"

REM -------------------------------
REM 4. START MOBILE (Expo)
REM -------------------------------
echo Starting Mobile (Expo)...
start wt -w 0 new-tab --title "MOBILE EXPO" -d "D:\development\aruna\apps\mobile" powershell -NoExit -Command "npx expo start --lan"

echo.
echo DEV ENVIRONMENT IS READY!
echo Frontend: http://localhost:3000
echo Backend : http://localhost:4000/api
echo Mobile  : Expo Metro Bundler
echo Domain  : http://aruna.test (backend only)
echo.
pause
exit