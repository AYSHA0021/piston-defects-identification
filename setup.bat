@echo off
REM Metal Rod Analyzer Setup Script for Windows
REM This script sets up the complete desktop application

echo 🔧 Setting up Metal Rod Analyzer...

REM Check if Python is installed
python --version >nul 2>&1
if errorlevel 1 (
    echo ❌ Python is not installed. Please install Python 3.8+ first.
    pause
    exit /b 1
)

REM Check if Node.js is installed
node --version >nul 2>&1
if errorlevel 1 (
    echo ❌ Node.js is not installed. Please install Node.js 16+ first.
    pause
    exit /b 1
)

REM Check if npm is installed
npm --version >nul 2>&1
if errorlevel 1 (
    echo ❌ npm is not installed. Please install npm first.
    pause
    exit /b 1
)

echo ✅ Prerequisites check passed

REM Create data directories
echo 📁 Creating data directories...
if not exist "data" mkdir data
if not exist "data\images" mkdir data\images
if not exist "data\images\measurement" mkdir data\images\measurement
if not exist "data\images\detection" mkdir data\images\detection
if not exist "data\results" mkdir data\results
if not exist "data\results\measurements" mkdir data\results\measurements
if not exist "data\results\detections" mkdir data\results\detections
if not exist "data\models" mkdir data\models

echo ✅ Data directories created

REM Setup Python backend
echo 🐍 Setting up Python backend...
cd backend

REM Create virtual environment
python -m venv venv
call venv\Scripts\activate.bat

REM Install requirements
pip install -r requirements.txt

echo ✅ Python backend setup complete

REM Setup Node.js frontend
echo ⚛️ Setting up React frontend...
cd ..\frontend

REM Install dependencies
npm install

echo ✅ React frontend setup complete

REM Setup root dependencies
echo 📦 Setting up root dependencies...
cd ..
npm install

echo ✅ Root dependencies installed

echo.
echo 🎉 Setup complete! You can now run the application:
echo.
echo To start the development environment:
echo   npm run dev
echo.
echo To start only the backend:
echo   npm run backend:dev
echo.
echo To start only the frontend:
echo   npm run frontend:dev
echo.
echo To build for production:
echo   npm run build
echo   npm run package
echo.
echo 📝 Note: Make sure to place your YOLO model file at:
echo   data\models\rust_detection_model.pt
echo.
echo 🚀 Happy analyzing!
pause



