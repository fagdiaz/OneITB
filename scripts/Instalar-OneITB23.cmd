@echo off
title OneITB23 - Instalador y Puesta en Marcha
setlocal

set "START_SCRIPT=%~dp0start-workstation.ps1"
set "SETUP_SCRIPT=%~dp0setup-workstation.ps1"
if exist "%~dp0scripts\start-workstation.ps1" (
    set "START_SCRIPT=%~dp0scripts\start-workstation.ps1"
    set "SETUP_SCRIPT=%~dp0scripts\setup-workstation.ps1"
)
if "%~1"=="" (
    powershell.exe -NoLogo -NoProfile -ExecutionPolicy Bypass -STA -File "%START_SCRIPT%"
) else (
    powershell.exe -NoLogo -NoProfile -ExecutionPolicy Bypass -File "%SETUP_SCRIPT%" -InstallMissing %*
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
