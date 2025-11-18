#!/bin/bash

echo "=================================================="
echo "  Action Dashboard - Setup Script"
echo "=================================================="
echo ""

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js 16+ first."
    echo "   Visit: https://nodejs.org/"
    exit 1
fi

echo "✓ Node.js version: $(node --version)"
echo ""

# Install backend dependencies
echo "📦 Installing backend dependencies..."
cd backend
npm install

if [ $? -ne 0 ]; then
    echo "❌ Failed to install backend dependencies"
    exit 1
fi

echo "✓ Backend dependencies installed"
echo ""

# Install frontend dependencies
echo "📦 Installing frontend dependencies..."
cd ../frontend
npm install

if [ $? -ne 0 ]; then
    echo "❌ Failed to install frontend dependencies"
    exit 1
fi

echo "✓ Frontend dependencies installed"
echo ""

# Initialize database
echo "🗄️  Initializing database..."
cd ../backend
node models/init-db.js 2>/dev/null || node -e "import('./models/database.js').then(m => m.initDatabase())"

if [ $? -ne 0 ]; then
    echo "⚠️  Database initialization had some warnings, but continuing..."
fi

echo ""

# Seed templates
echo "📋 Seeding preset templates..."
node models/seedTemplates.js

if [ $? -ne 0 ]; then
    echo "❌ Failed to seed templates"
    exit 1
fi

echo ""

# Seed sample data
echo "📝 Seeding sample data..."
node models/seedSampleData.js

echo ""
echo "=================================================="
echo "  ✓ Setup Complete!"
echo "=================================================="
echo ""
echo "To start the application:"
echo ""
echo "  Terminal 1 (Backend):"
echo "    cd backend"
echo "    npm start"
echo ""
echo "  Terminal 2 (Frontend):"
echo "    cd frontend"
echo "    npm run dev"
echo ""
echo "Then open: http://localhost:3000"
echo ""
echo "=================================================="
