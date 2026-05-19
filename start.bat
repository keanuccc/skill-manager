@echo off
cd /d "%~dp0"
echo Starting Skill Manager...
start http://localhost:3000
npx next dev
