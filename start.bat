@echo off
echo Starting Agent Eval Tool...
echo.

:: Check if Python is installed
python --version >nul 2>&1
if %errorlevel% neq 0 (
    echo Python is not installed. Please install Python 3.9+ first.
    pause
    exit /b 1
)

:: Check if Node.js is installed
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo Node.js is not installed. Please install Node.js 18+ first.
    pause
    exit /b 1
)

:: Start backend
echo Starting backend server...
cd backend
if not exist venv (
    echo Creating virtual environment...
    python -m venv venv
)

echo Activating virtual environment...
call venv\Scripts\activate

echo Installing Python dependencies...
pip install -r requirements.txt -q

echo Starting FastAPI server on port 8002...
start "Backend Server" cmd /k python main.py
cd ..

:: Start frontend
echo.
echo Starting frontend server...
cd frontend

if not exist node_modules (
    echo Installing Node.js dependencies...
    call npm install
)

echo Starting Vite dev server on port 5175...
start "Frontend Server" cmd /k npm run dev
cd ..

echo.
echo ========================================
echo Agent Eval Tool is starting!
echo.
echo Frontend: http://localhost:5175
echo Backend:  http://localhost:8002
echo API Docs: http://localhost:8002/docs
echo.
echo Press any key to open the application...
pause >nul

start http://localhost:5175