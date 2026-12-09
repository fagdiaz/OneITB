@echo off
title OneITB23 - Instalador y Puesta en Marcha
setlocal

set "SCRIPT_DIR=%~dp0"
if "%~1"=="" (
    powershell.exe -NoLogo -NoProfile -ExecutionPolicy Bypass -STA -File "%SCRIPT_DIR%start-workstation.ps1"
) else (
    powershell.exe -NoLogo -NoProfile -ExecutionPolicy Bypass -File "%SCRIPT_DIR%setup-workstation.ps1" -InstallMissing %*
)
set "EXIT_CODE=%ERRORLEVEL%"

if "%EXIT_CODE%"=="3010" (
    echo.
    echo [OneITB23] Reinicio de Windows requerido. Reinicie para continuar.
    pause
) else if not "%EXIT_CODE%"=="0" (
    echo.
    echo [OneITB23] El proceso finalizo con codigo %EXIT_CODE%.
    pause
)

endlocal & exit /b %EXIT_CODE%
