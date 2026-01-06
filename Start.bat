@echo off

REM ===== Start Backend =====
start cmd /k "cd /d D:\StoreProject\backend && npm run dev"

REM ===== Start Frontend =====
start cmd /k "cd /d D:\StoreProject\Frontend && npm run dev"

REM ===== Open Browser =====
timeout /t 3 > nul
start http://localhost:5173
