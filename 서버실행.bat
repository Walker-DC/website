@echo off
title 로컬 웹 서버
echo 웹 서버를 시작합니다... 브라우저가 곧 열립니다.
cd /d "%~dp0"
start http://localhost:8000
python -m http.server 8000
pause
