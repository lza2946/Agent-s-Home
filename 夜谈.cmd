@echo off
setlocal
cd /d "%~dp0"
node -e "process.exit(Number(process.versions.node.split('.')[0])>=24?0:1)"
if errorlevel 1 (
  echo Please install Node.js 24 or newer.
  pause
  exit /b 1
)
if not exist "%USERPROFILE%\.echo-isle" mkdir "%USERPROFILE%\.echo-isle"
if not exist "%USERPROFILE%\.echo-isle\salon.env" copy salon\settings.example "%USERPROFILE%\.echo-isle\salon.env" >nul
echo Settings: %USERPROFILE%\.echo-isle\salon.env
node --env-file="%USERPROFILE%\.echo-isle\salon.env" salon/server.mjs --open
if errorlevel 1 pause
