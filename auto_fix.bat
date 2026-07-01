@echo off
title SIMAD PL/SQL Auto-Fixer
echo ========================================================
echo 🛠️ AUTOMATIC FIX: Ku shubista Database-ka iyo Server-ka
echo ========================================================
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
echo Waxaa lagu shubayaa Database-ka oo dhan...
set "WORKDIR=%~dp0"
sqlplus system/123@localhost/xe @"%WORKDIR%sql\init.sql"

echo.
echo ========================================================
echo 🚀 Kicinaya Node.js Server-ka...
echo ========================================================
node server.js

if %errorlevel% neq 0 (
    echo.
    echo ❌ Server-ku wuu fashilmay inuu kiciyo!
    echo Fadlan hubi in database-kaaga Oracle uu shaqaynayo, iyo in Node Modules ay installed yihiin (npm install).
)
pause
