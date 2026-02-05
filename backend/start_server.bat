@echo off
echo Starting FastAPI server...
echo.
echo Note: Make sure you have installed the required dependencies using:
echo   pip install -r requirements.txt
echo.
echo Starting server on http://localhost:8000
echo Press Ctrl+C to stop the server
echo.
python -m uvicorn main:app --host 0.0.0.0 --port 8000 --reload
pause