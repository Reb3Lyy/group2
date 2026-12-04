@echo off
chcp 65001 >nul
cd /d "%~dp0"

javac -encoding UTF-8 -cp ".;*" Server.java
if errorlevel 1 (
    echo Ошибка компиляции!
    pause
    exit /b 1
)

java -cp ".;*" Server
pause