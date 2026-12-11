@echo off
title OneITB - Preparar Kit Offline Portable
setlocal

set "SCRIPT_DIR=%~dp0"
powershell.exe -NoLogo -NoProfile -ExecutionPolicy Bypass -File "%SCRIPT_DIR%prepare-offline-kit.ps1" %*
set "EXIT_CODE=%ERRORLEVEL%"

if not "%EXIT_CODE%"=="0" (
    echo.
    echo [OneITB] El generador de kit offline finalizo con codigo %EXIT_CODE%.
    pause
) else (
    echo.
    pause
)

endlocal & exit /b %EXIT_CODE%
