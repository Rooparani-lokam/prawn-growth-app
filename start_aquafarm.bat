@echo off
echo 🦐 Starting AquaFarm Pro...
echo.

REM Check if virtual environment exists
if not exist "aquafarm_env" (
    echo Creating virtual environment...
    python -m venv aquafarm_env
)

REM Activate virtual environment
echo Activating virtual environment...
call aquafarm_env\Scripts\activate.bat

REM Install requirements
echo Installing dependencies...
pip install -r requirements.txt

REM Start the application
echo Starting Flask application...
echo.
echo 🌊 AquaFarm Pro is starting...
echo 📱 Open your browser and go to: http://localhost:5000
echo.
python app.py

pause
