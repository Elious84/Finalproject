@echo off
REM Double-clique pour lancer la demo live (1 fenetre Chrome, 4 onglets deja connectes).
cd /d "%~dp0.."
node demo-live\launch.cjs %*
pause
