@echo off
setlocal
cd /d "%~dp0"
node -e "const [maj,min]=process.versions.node.split('.').map(Number);process.exit(maj>22||(maj===22&&min>=13)?0:1)"
if errorlevel 1 (
  echo Please install Node.js 22.13 or newer.
  pause
  exit /b 1
)

node salon/server.mjs --demo --open
if errorlevel 1 pause
