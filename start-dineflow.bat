@echo off
title DineFlow - Full Stack Restaurant System
echo ========================================================
echo         DINEFLOW RESTAURANT MANAGEMENT SYSTEM
echo ========================================================
echo.
echo [1/3] Starting Spring Boot Backend on port 8085...
start "DineFlow Backend (Port 8085)" java -jar "%~dp0dineflow-backend\target\dineflow-backend-0.0.1-SNAPSHOT.jar"

echo [2/3] Waiting for backend initialization...
timeout /t 6 /nobreak > nul

echo [3/3] Starting React Frontend on port 5173...
cd "%~dp0dineflow-frontend"
start "DineFlow Frontend (Port 5173)" cmd /c "npx vite --host 0.0.0.0 --port 5173"

echo.
echo ========================================================
echo               DINEFLOW IS READY & RUNNING!
echo ========================================================
echo Local Customer URL:  http://localhost:5173
echo Local Network URL:   http://192.168.224.232:5173
echo Backend API URL:     http://localhost:8085
echo.
echo Default Admin Credentials:
echo Username: admin
echo Password: admin123
echo ========================================================
echo.
pause

