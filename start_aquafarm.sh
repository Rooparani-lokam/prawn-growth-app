#!/bin/bash

echo "🦐 Starting AquaFarm Pro..."
echo ""

# Check if virtual environment exists
if [ ! -d "aquafarm_env" ]; then
    echo "Creating virtual environment..."
    python3 -m venv aquafarm_env
fi

# Activate virtual environment
echo "Activating virtual environment..."
source aquafarm_env/bin/activate

# Install requirements
echo "Installing dependencies..."
pip install -r requirements.txt

# Start the application
echo "Starting Flask application..."
echo ""
echo "🌊 AquaFarm Pro is starting..."
echo "📱 Open your browser and go to: http://localhost:5000"
echo ""
python app.py
