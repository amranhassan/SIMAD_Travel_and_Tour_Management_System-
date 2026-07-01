@echo off
title Travel & Tour Management System Launcher
echo ========================================================
echo TRAVEL & TOUR MANAGEMENT SYSTEM LAUNCHER
echo ========================================================
echo.
echo Installing node modules (if not already installed)...
call npm install
echo.
echo Starting Oracle XE services if needed...
sc query OracleServiceXE | find "RUNNING" >nul
if errorlevel 1 (
    echo Starting OracleServiceXE...
    net start OracleServiceXE
) else (
    echo OracleServiceXE is already running.
)
sc query OracleXETNSListener | find "RUNNING" >nul
if errorlevel 1 (
    echo Starting OracleXETNSListener...
    net start OracleXETNSListener
) else (
    echo OracleXETNSListener is already running.
)
echo.
echo Starting the Node.js backend server...
echo Server should start on port 5000...
echo.
node server.js
if %errorlevel% neq 0 (
    echo.
    echo ❌ Server-ku wuu fashilmay inuu kiciyo!
    echo Fadlan hubi in database-kaaga Oracle uu shaqaynayo.
)
pause
