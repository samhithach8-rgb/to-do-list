@echo off
echo Starting To-Do Pro Application...

:: Check if Python is installed
python --version >nul 2>&1
IF %ERRORLEVEL% NEQ 0 (
    echo ========================================================
    echo ERROR: Python is not installed or not added to PATH.
    echo ========================================================
    echo Please download and install Python from:
    echo https://www.python.org/downloads/
    echo.
    echo IMPORTANT: During installation, make sure to check the box 
    echo that says "Add Python.exe to PATH" at the bottom of the window!
    echo.
    pause
    exit /b
)

:: Create virtual environment if it doesn't exist
IF NOT EXIST "venv" (
    echo Creating virtual environment...
    python -m venv venv
)

:: Activate virtual environment
call venv\Scripts\activate.bat

:: Install requirements
echo Installing dependencies...
pip install -r requirements.txt

:: Run the app
echo.
echo ========================================================
echo Server is starting! 
echo Keep this window open. To view your web page, 
echo open your web browser and go to:
echo http://127.0.0.1:5000
echo ========================================================
echo.
python app.py
pause
