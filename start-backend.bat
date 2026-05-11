@echo off
REM Weather Dashboard - Backend Server Launcher
REM This script starts the Express backend server
set SCRIPT_DIR=%~dp0
set BACKEND_DIR=%SCRIPT_DIR%backend

echo.
echo ============================================
echo   Weather Dashboard - Backend Server
echo ============================================
echo.

REM Check if Node.js is available
node --version >nul 2>&1
if %ERRORLEVEL% EQU 0 (
    echo Node.js found: 
    node --version
    echo.
    pushd "%BACKEND_DIR%"
    
    REM Check if node_modules exists
    if not exist node_modules (
        echo Installing dependencies...
        call npm install
        if %ERRORLEVEL% NEQ 0 (
            echo.
            echo Installing with legacy peer deps...
            call npm install --legacy-peer-deps
        )
    )
    
    echo.
    echo Starting backend server on port 3000...
    echo Health Check: http://localhost:3000/health
    echo.
    call npm start
    popd
    goto end
)

REM Node.js not found
echo ERROR: Node.js is not installed!
echo.
echo Please install Node.js from: https://nodejs.org/
echo You need Node.js v18 or higher
echo.
pause

:end
