@echo off
setlocal
cd /d "%~dp0"
set "browser=%ProgramFiles%\Google\Chrome\Application\chrome.exe"
if not exist "%browser%" set "browser=%LocalAppData%\Google\Chrome\Application\chrome.exe"
if not exist "%browser%" set "browser=%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe"
if not exist "%browser%" (echo Can cai Chrome hoac Edge & pause & exit /b 1)
set "PORT=3217"
set "HOST=127.0.0.1"
curl.exe -fsI "http://127.0.0.1:3217/giao-huong-13s.mp3" >nul 2>nul
if errorlevel 1 (
 start "Thiep Nghia Ha" /min node server.js
 timeout /t 2 /nobreak >nul
)
start "" "%browser%" --user-data-dir="%TEMP%\NghiaHa-Wedding-Preview" --no-first-run --no-default-browser-check --autoplay-policy=no-user-gesture-required --app=http://127.0.0.1:3217/

