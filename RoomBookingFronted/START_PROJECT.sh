#!/bin/bash

echo "========================================"
echo "  Hotel Booking System - Quick Start"
echo "========================================"
echo ""

echo "[1/4] Checking Node.js installation..."
if ! command -v node &> /dev/null; then
    echo "ERROR: Node.js is not installed!"
    echo "Please install Node.js from https://nodejs.org/"
    exit 1
fi
echo "✓ Node.js is installed"
echo ""

echo "[2/4] Starting Backend Server..."
cd backend-node
npm start &
BACKEND_PID=$!
cd ..
sleep 3
echo "✓ Backend server starting..."
echo ""

echo "[3/4] Starting Frontend Server..."
cd frontend
npm run dev &
FRONTEND_PID=$!
cd ..
sleep 3
echo "✓ Frontend server starting..."
echo ""

echo "[4/4] Opening browser..."
sleep 5
if command -v xdg-open &> /dev/null; then
    xdg-open http://localhost:5173
elif command -v open &> /dev/null; then
    open http://localhost:5173
fi
echo "✓ Browser opened"
echo ""

echo "========================================"
echo "  Setup Complete!"
echo "========================================"
echo ""
echo "Backend:  http://localhost:8080"
echo "Frontend: http://localhost:5173"
echo ""
echo "Note: Make sure you have:"
echo "  - Database 'hotel_booking' created"
echo "  - Tables created (run create-tables.sql)"
echo "  - Dependencies installed (npm install in both folders)"
echo ""
echo "Press Ctrl+C to stop servers"
wait
