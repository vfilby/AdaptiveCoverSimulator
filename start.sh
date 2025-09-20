#!/bin/bash

# Adaptive Cover Simulator Startup Script

echo "🏠 Starting Adaptive Cover Simulator..."

# Check if we're in the correct directory
if [ ! -f "README.md" ]; then
    echo "❌ Please run this script from the AdaptiveCoverSimulator root directory"
    exit 1
fi

# Function to check if a command exists
command_exists() {
    command -v "$1" >/dev/null 2>&1
}

# Check dependencies
echo "📋 Checking dependencies..."

if ! command_exists python3; then
    echo "❌ Python 3 is required but not installed"
    exit 1
fi

if ! command_exists node; then
    echo "❌ Node.js is required but not installed"
    exit 1
fi

if ! command_exists npm; then
    echo "❌ npm is required but not installed"
    exit 1
fi

echo "✅ Dependencies check passed"

# Install backend dependencies
echo "📦 Installing backend dependencies..."
cd backend
if [ ! -d "venv" ]; then
    python3 -m venv venv
fi

source venv/bin/activate

if ! pip install -r requirements.txt; then
    echo "❌ Failed to install backend dependencies"
    exit 1
fi

echo "✅ Backend dependencies installed"

# Install frontend dependencies
echo "📦 Installing frontend dependencies..."
cd ../frontend

if ! npm install; then
    echo "❌ Failed to install frontend dependencies"
    exit 1
fi

echo "✅ Frontend dependencies installed"

# Start the applications
echo "🚀 Starting applications..."

# Start backend in background
cd ../backend
source venv/bin/activate
python main.py &
BACKEND_PID=$!

echo "✅ Backend started (PID: $BACKEND_PID)"
sleep 3

# Start frontend
cd ../frontend
echo "✅ Starting frontend..."
echo "🌐 Open http://localhost:3000 in your browser"
npm run dev &
FRONTEND_PID=$!

echo "✅ Frontend started (PID: $FRONTEND_PID)"

# Handle shutdown
cleanup() {
    echo ""
    echo "🛑 Shutting down..."
    kill $BACKEND_PID 2>/dev/null
    kill $FRONTEND_PID 2>/dev/null
    echo "✅ Applications stopped"
    exit 0
}

trap cleanup SIGINT SIGTERM

echo ""
echo "✅ Adaptive Cover Simulator is running!"
echo "   Frontend: http://localhost:3000"
echo "   Backend API: http://localhost:8000"
echo "   Press Ctrl+C to stop"
echo ""

# Wait for user interruption
wait