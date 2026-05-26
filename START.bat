@echo off
REM Clinic Management System - Auto Start Script
REM Just double-click to run!

color 0A
cls

echo.
echo ============================================
echo   Annapurana Clinic Management System
echo ============================================
echo.

REM Check if Node.js is installed
node --version >nul 2>&1
if errorlevel 1 (
    color 0C
    echo.
    echo ERROR: Node.js is not installed!
    echo.
    echo Please install Node.js first:
    echo https://nodejs.org (Download LTS version)
    echo.
    pause
    exit /b 1
)

echo [OK] Node.js found
echo.

REM Check if dependencies are installed
if not exist "node_modules" (
    echo Installing dependencies... This may take 2-3 minutes
    echo Please wait...
    echo.
    call npm install
    if errorlevel 1 (
        color 0C
        echo.
        echo ERROR: Failed to install dependencies
        echo.
        pause
        exit /b 1
    )
)

echo.
echo ============================================
echo   Starting Application...
echo ============================================
echo.

REM Kill any existing process on port 5000
netstat -ano | findstr :5000 >nul
if not errorlevel 1 (
    echo Closing existing application on port 5000...
    for /f "tokens=5" %%a in ('netstat -ano ^| findstr :5000') do (
        taskkill /PID %%a /F >nul 2>&1
    )
    timeout /t 1 /nobreak >nul
)

REM Start the server
echo.
echo Starting server... Please wait...
echo.

start /B npm run serve >nul 2>&1

REM Wait for server to start
timeout /t 3 /nobreak >nul

REM Check if server is running
netstat -ano | findstr :5000 >nul
if errorlevel 1 (
    color 0C
    echo.
    echo ERROR: Server failed to start
    echo.
    pause
    exit /b 1
)

echo.
echo ============================================
echo   SUCCESS! Application is Running
echo ============================================
echo.
echo Opening application in your browser...
echo.

REM Open browser
timeout /t 2 /nobreak >nul
start http://localhost:5000

echo.
echo ============================================
echo   Login Information:
echo   Username: admin
echo   Password: admin123
echo ============================================
echo.
echo Keep this window open while using the app.
echo.
echo To STOP the application, close this window.
echo.
pause
