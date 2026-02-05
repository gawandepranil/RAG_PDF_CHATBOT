# PDF RAG System - Deployment Guide

This guide provides detailed instructions for setting up and running both the frontend and backend components of the PDF RAG system.

## Table of Contents
1. [Prerequisites](#prerequisites)
2. [Backend Setup](#backend-setup)
3. [Frontend Setup](#frontend-setup)
4. [Environment Configuration](#environment-configuration)
5. [Running the Application](#running-the-application)
6. [Troubleshooting](#troubleshooting)

## Prerequisites

Before starting, ensure you have the following installed:

### For Backend (Python)
- Python 3.8 or higher
- pip package manager

### For Frontend (JavaScript/TypeScript)
- Node.js (version 16 or higher)
- npm or yarn package manager

### API Keys
- Groq API Key (required for LLM access)

## Backend Setup

### 1. Navigate to the backend directory:
```bash
cd c:\Users\acer\OneDrive\Desktop\Pdf\backend
```

### 2. Install Python dependencies:
```bash
pip install -r requirements.txt
```

If you encounter issues with specific packages, you can install them individually:
```bash
pip install fastapi uvicorn python-multipart pydantic langchain-community langchain-huggingface faiss-cpu langchain-groq python-dotenv PyPDF2 sqlalchemy passlib bcrypt python-jose
```

### 3. Initialize the database:
The database will be automatically created when you start the backend server for the first time.

### 4. Verify backend setup:
```bash
python -c "import rag; print('RAG module imported successfully')"
```

## Frontend Setup

### 1. Navigate to the frontend directory:
```bash
cd c:\Users\acer\OneDrive\Desktop\Pdf\frontend\docupal-ai
```

### 2. Install frontend dependencies:
```bash
npm install
```

### 3. Verify frontend setup:
```bash
npm run build
```

## Environment Configuration

### 1. Create the environment file:
Create a `.env` file in the root directory (`c:\Users\acer\OneDrive\Desktop\Pdf\.env`):

```
GROQ_API_KEY=your_groq_api_key_here
```

Replace `your_groq_api_key_here` with your actual Groq API key.

### 2. Backend Environment:
The backend will automatically load the `.env` file from the parent directory.

## Running the Application

### Method 1: Automatic Startup (Recommended)
Run the provided batch script from the root directory:
```bash
start_app.bat
```

This will start both the backend and frontend simultaneously.

### Method 2: Manual Startup (Separate Terminals)

#### Terminal 1: Start the Backend Server
```bash
cd c:\Users\acer\OneDrive\Desktop\Pdf\backend
python -m uvicorn main:app --host 0.0.0.0 --port 8000
```

#### Terminal 2: Start the Frontend
```bash
cd c:\Users\acer\OneDrive\Desktop\Pdf\frontend\docupal-ai
npm run dev
```

### Expected Outputs:

#### Backend:
When the backend starts successfully, you should see:
```
INFO:     Uvicorn running on http://0.0.0.0:8000
INFO:     Started reloader process [PID]
INFO:     Started server process [PID]
INFO:     Waiting for application startup.
INFO:     Application startup complete.
```

#### Frontend:
When the frontend starts successfully, you should see:
```
Local: http://localhost:5173
Network: http://[your-ip]:5173
```

## Application Access

- **Frontend UI**: Open your browser and navigate to `http://localhost:5173`
- **Backend API**: The API endpoints are available at `http://localhost:8000`
- **API Documentation**: Visit `http://localhost:8000/docs` for interactive API documentation

## API Endpoints

### Backend Endpoints:
- `GET /` - Health check
- `POST /upload/` - Upload PDF files (requires authentication)
- `POST /ask/` - Ask questions about the PDF (requires authentication)
- `POST /register/` - Register new user
- `POST /token/` - Login and get access token
- `POST /chats/` - Create new chat session
- `GET /chats/` - List user's chats
- `GET /chats/{chat_id}/messages/` - Get messages for a chat
- `POST /chats/{chat_id}/messages/` - Add message to chat
- `GET /chats/search/` - Search chats by content
- `DELETE /chats/{chat_id}/` - Delete a chat

### Frontend Components:
- Drag and drop area for PDF uploads
- Chat interface for asking questions
- Document status indicators
- Conversation history panel
- User authentication (login/register)
- Chat history persistence
- Chat search functionality

## Troubleshooting

### Common Issues:

#### 1. Backend fails to start
**Issue**: ModuleNotFoundError for 'rag'
**Solution**: Ensure the backend is started from the correct directory and that the parent directory contains the rag.py file.

#### 2. Frontend cannot connect to backend
**Issue**: Network errors when uploading files or asking questions
**Solution**: Verify both services are running and accessible. Check that the frontend is making requests to `http://localhost:8000`.

#### 3. Dependency installation issues
**Issue**: Package installation fails
**Solution**: 
- For Windows: Install Microsoft C++ Build Tools for faiss-cpu
- Upgrade pip: `pip install --upgrade pip`
- Use virtual environment: `python -m venv venv && source venv/bin/activate` (Linux/Mac) or `venv\Scripts\activate` (Windows)

#### 4. API Key issues
**Issue**: "Unauthorized" or "Invalid API key" errors
**Solution**: Verify your GROQ_API_KEY is correctly set in the .env file

#### 5. Port conflicts
**Issue**: "Port already in use" error
**Solution**: Change the port numbers in the startup commands:
- Backend: `python -m uvicorn main:app --host 0.0.0.0 --port 8001`
- Update frontend API calls to use the new port

### Verification Steps:

#### Backend Verification:
1. Start the backend server
2. Visit `http://localhost:8000/docs` in your browser
3. You should see the FastAPI documentation page

#### Frontend Verification:
1. Start the frontend
2. Open `http://localhost:5173` in your browser
3. You should see the PDF Assistant interface

#### Integration Verification:
1. Upload a PDF file
2. Wait for the "Ready to answer questions" status
3. Ask a question
4. You should receive a response based on the PDF content
5. Check that the conversation is saved in the database
6. Verify you can see chat history in the sidebar

## Database Features

### Database Structure:
The system uses SQLite for storing:
- User accounts with encrypted passwords
- Chat sessions associated with users and documents
- Individual messages with timestamps

### Key Features:
- **User Authentication**: Secure login/registration with JWT tokens
- **Chat Persistence**: All conversations are automatically saved
- **Search Functionality**: Search chats by document name or message content
- **User Isolation**: Each user can only access their own chats
- **Automatic Cleanup**: Messages are deleted when chats are removed

### Database Location:
The SQLite database file is created at: `backend/chat_history.db`

This file should be backed up regularly to preserve chat history.

## Production Deployment Notes

### For Backend:
- Use a production WSGI server like Gunicorn
- Configure proper logging
- Set up SSL certificates
- Use environment variables for configuration

### For Frontend:
- Build for production: `npm run build`
- Serve static files through a web server like Nginx
- Configure proxy settings if needed

## Stopping the Application

To stop either service:
- Press `Ctrl+C` in the terminal where the service is running

## Updates and Maintenance

### Updating Dependencies:
1. Backend: Update `requirements.txt` and reinstall
2. Frontend: Update `package.json` and reinstall with `npm install`

### Backup:
- Regularly backup your `.env` file containing API keys
- Consider backing up processed document indices if using persistent storage