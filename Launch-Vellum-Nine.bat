@echo off
setlocal
set "MODE=preview"
if /i "%~1"=="dev" set "MODE=dev"
powershell -ExecutionPolicy Bypass -File "%~dp0scripts\launch_local.ps1" -Mode %MODE%
pause
