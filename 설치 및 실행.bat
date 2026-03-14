@echo off
chcp 65001 >nul
cd /d "%~dp0"

echo [1/2] 의존성 설치 중...
call npm install
if errorlevel 1 (
    echo.
    echo Node.js가 설치되어 있지 않거나 PATH에 없습니다.
    echo https://nodejs.org 에서 LTS 버전을 설치한 뒤 다시 실행해 주세요.
    pause
    exit /b 1
)

echo.
echo [2/2] 개발 서버 시작 중...
echo 브라우저에서 http://localhost:5173 으로 접속하세요.
echo 종료하려면 이 창에서 Ctrl+C를 누르세요.
echo.
call npm run dev

pause
