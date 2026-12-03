@echo off
title OneITB23 - Instalador y Puesta en Marcha
setlocal

set "SCRIPT_DIR=%~dp0"
powershell.exe -NoLogo -NoProfile -ExecutionPolicy Bypass -File "%SCRIPT_DIR%setup-workstation.ps1" -InstallMissing %*
set "EXIT_CODE=%ERRORLEVEL%"

if not "%EXIT_CODE%"=="0" (
    echo.
    echo [OneITB23] El proceso finalizo con codigo %EXIT_CODE%.
    pause
) else (
    echo.
    pause
)

endlocal & exit /b %EXIT_CODE%
