@echo off
setlocal
cd /d "%~dp0"
node -e "if(!require('./config.json').servidor)process.exit(1)"
if errorlevel 1 (
 echo Preencha servidor e porta, salve e abra Iniciar.cmd novamente.
 start "" notepad.exe config.json
 goto fim
)
if not exist node_modules\prismarine-bedrock\index.js (
 call npm.cmd install --no-audit --no-fund
 if errorlevel 1 goto fim
)
choice /C TE /M "T para testar, E para executar"
if errorlevel 2 (node bot.js) else (node bot.js --test)
:fim
pause
