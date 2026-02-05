@echo off
echo Starting PDF RAG Application...
echo.
echo Make sure you have installed the required packages:
echo pip install -r requirements.txt
echo.
echo Starting backend server...
start cmd /k "cd /d backend && python -m uvicorn main:app --host 0.0.0.0 --port 8000"
echo.
echo Starting frontend development server...
start cmd /k "cd /d frontend && npm start"
echo.
echo Both servers are starting. The frontend will be available at http://localhost:3000
echo The backend API will be available at http://localhost:8000
pause