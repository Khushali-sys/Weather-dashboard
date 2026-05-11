@echo off
REM Weather Dashboard - Frontend Server Launcher
REM This script starts a local web server for development
set SCRIPT_DIR=%~dp0
set FRONTEND_DIR=%SCRIPT_DIR%frontend

echo.
echo ============================================
echo   Weather Dashboard - Frontend Server
echo ============================================
echo.

REM Check if Python is available
python --version >nul 2>&1
if %ERRORLEVEL% EQU 0 (
    echo Starting Python HTTP server from:
    echo %FRONTEND_DIR%
    echo.
    echo Opening http://localhost:8000/index.html in your browser...
    echo.
    start "Weather Dashboard Frontend" cmd /k "pushd \"%FRONTEND_DIR%\" && python -m http.server 8000"
    timeout /t 2 >nul
    start "" http://localhost:8000/index.html
    goto end
)

REM Check if Node.js is available
node --version >nul 2>&1
if %ERRORLEVEL% EQU 0 (
    echo Starting Node.js HTTP server from:
    echo %FRONTEND_DIR%
    echo.
    echo Opening http://localhost:8080/index.html in your browser...
    echo.
    start "Weather Dashboard Frontend" cmd /k "pushd \"%FRONTEND_DIR%\" && npx http-server -p 8080"
    timeout /t 3 >nul
    start "" http://localhost:8080/index.html
    goto end
)

REM Neither Python nor Node.js found
echo ERROR: Could not find Python or Node.js!
echo.
echo Please install one of the following:
echo - Python 3: https://www.python.org/downloads/
echo - Node.js: https://nodejs.org/
echo.
pause

:end
