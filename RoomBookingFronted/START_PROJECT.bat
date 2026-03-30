@echo off
echo ========================================
echo   Hotel Booking System - Quick Start
echo ========================================
echo.

echo [1/4] Checking Node.js installation...
node --version >nul 2>&1
if errorlevel 1 (
    echo ERROR: Node.js is not installed!
    echo Please install Node.js from https://nodejs.org/
    pause
    exit /b 1
)
echo ✓ Node.js is installed
echo.

echo [2/4] Starting Backend Server...
echo Please wait...
start "Backend Server" cmd /k "cd backend-node && npm start"
timeout /t 3 >nul
echo ✓ Backend server starting...
echo.

echo [3/4] Starting Frontend Server...
echo Please wait...
start "Frontend Server" cmd /k "cd frontend && npm run dev"
timeout /t 3 >nul
echo ✓ Frontend server starting...
echo.

echo [4/4] Opening browser...
timeout /t 5 >nul
start http://localhost:5173
echo ✓ Browser opened
echo.

echo ========================================
echo   Setup Complete!
echo ========================================
echo.
echo Backend:  http://localhost:8080
echo Frontend: http://localhost:5173
echo.
echo Note: Make sure you have:
echo   - Database 'hotel_booking' created
echo   - Tables created (run create-tables.sql)
echo   - Dependencies installed (npm install in both folders)
echo.
pause
