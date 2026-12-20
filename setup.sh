#!/bin/bash

# Metal Rod Analyzer Setup Script
# This script sets up the complete desktop application

echo "🔧 Setting up Metal Rod Analyzer..."

# Check if Python is installed
if ! command -v python3 &> /dev/null; then
    echo "❌ Python 3 is not installed. Please install Python 3.8+ first."
    exit 1
fi

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js 16+ first."
    exit 1
fi

# Check if npm is installed
if ! command -v npm &> /dev/null; then
    echo "❌ npm is not installed. Please install npm first."
    exit 1
fi

echo "✅ Prerequisites check passed"

# Create data directories
echo "📁 Creating data directories..."
mkdir -p data/images/measurement
mkdir -p data/images/detection
mkdir -p data/results/measurements
mkdir -p data/results/detections
mkdir -p data/models

echo "✅ Data directories created"

# Setup Python backend
echo "🐍 Setting up Python backend..."
cd backend

# Create virtual environment
python3 -m venv venv
source venv/bin/activate

# Install requirements
pip install -r requirements.txt

echo "✅ Python backend setup complete"

# Setup Node.js frontend
echo "⚛️ Setting up React frontend..."
cd ../frontend

# Install dependencies
npm install

echo "✅ React frontend setup complete"

# Setup root dependencies
echo "📦 Setting up root dependencies..."
cd ..
npm install

echo "✅ Root dependencies installed"

echo ""
echo "🎉 Setup complete! You can now run the application:"
echo ""
echo "To start the development environment:"
echo "  npm run dev"
echo ""
echo "To start only the backend:"
echo "  npm run backend:dev"
echo ""
echo "To start only the frontend:"
echo "  npm run frontend:dev"
echo ""
echo "To build for production:"
echo "  npm run build"
echo "  npm run package"
echo ""
echo "📝 Note: Make sure to place your YOLO model file at:"
echo "  data/models/rust_detection_model.pt"
echo ""
echo "🚀 Happy analyzing!"



