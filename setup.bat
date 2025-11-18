@echo off
echo ==================================================
echo   Action Dashboard - Setup Script
echo ==================================================
echo.

REM Check if Node.js is installed
where node >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo X Node.js is not installed. Please install Node.js 16+ first.
    echo   Visit: https://nodejs.org/
    pause
    exit /b 1
)

echo + Node.js is installed
echo.

REM Install backend dependencies
echo Installing backend dependencies...
cd backend
call npm install

if %ERRORLEVEL% NEQ 0 (
    echo X Failed to install backend dependencies
    pause
    exit /b 1
)

echo + Backend dependencies installed
echo.

REM Install frontend dependencies
echo Installing frontend dependencies...
cd ..\frontend
call npm install

if %ERRORLEVEL% NEQ 0 (
    echo X Failed to install frontend dependencies
    pause
    exit /b 1
)

echo + Frontend dependencies installed
echo.

REM Initialize database
echo Initializing database...
cd ..\backend
node models\seedTemplates.js

if %ERRORLEVEL% NEQ 0 (
    echo X Failed to initialize database
    pause
    exit /b 1
)

echo.

REM Seed sample data
echo Seeding sample data...
node models\seedSampleData.js

echo.
echo ==================================================
echo   + Setup Complete!
echo ==================================================
echo.
echo To start the application:
echo.
echo   Terminal 1 (Backend):
echo     cd backend
echo     npm start
echo.
echo   Terminal 2 (Frontend):
echo     cd frontend
echo     npm run dev
echo.
echo Then open: http://localhost:3000
echo.
echo ==================================================
pause
