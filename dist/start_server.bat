@echo off
rem TwiceMarked - local static server launcher
rem If index.html shows a blank page, run this script instead.
rem Game URL: http://localhost:8080
cd /d "%~dp0"
where python >nul 2>nul
if %errorlevel%==0 (
  echo Starting server... open http://localhost:8080 in your browser.
  start "" http://localhost:8080
  python -m http.server 8080
  goto :eof
)
where py >nul 2>nul
if %errorlevel%==0 (
  echo Starting server... open http://localhost:8080 in your browser.
  start "" http://localhost:8080
  py -m http.server 8080
  goto :eof
)
echo Python not found. Install Python, or just open index.html directly in your browser.
pause