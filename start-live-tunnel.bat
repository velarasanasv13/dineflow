@echo off
title DineFlow - Live Public Tunnel
echo ========================================================
echo       STARTING DINEFLOW PUBLIC INTERNET TUNNEL
echo ========================================================
echo.
echo Forwarding port 5173 to public HTTPS tunnel...
echo (You can share the generated HTTPS link with anyone on mobile or external network)
echo.
ssh -o StrictHostKeyChecking=no -R 80:127.0.0.1:5173 nokey@localhost.run
pause

