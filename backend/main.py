from fastapi import FastAPI, UploadFile, File, HTTPException, Form, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from pydantic import BaseModel, Field
import tempfile
import os
from pathlib import Path
import shutil
import logging
import sys
import os

sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from rag import run_rag

# Set up logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = FastAPI(title="PDF RAG API", description="RAG system for PDF documents")

# Note: Database functionality removed for simplified version

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, replace with specific origins
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class QuestionRequest(BaseModel):
    question: str

@app.post("/upload/")
async def upload_pdf(file: UploadFile = File(...)):
    """
    Upload a PDF file to the server
    """
    logger.info(f"Received file upload request for {file.filename}")
    
    if file.content_type != "application/pdf":
        logger.warning(f"Invalid file type uploaded: {file.content_type}")
        raise HTTPException(status_code=400, detail="Only PDF files are allowed")
    
    # Create temporary directory to store uploaded file
    temp_dir = Path(tempfile.mkdtemp())
    file_path = temp_dir / file.filename
    
    # Save uploaded file
    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)
    
    # Store file info in a simple way (in production, use a database)
    uploaded_files_dir = Path("uploaded_files")
    uploaded_files_dir.mkdir(exist_ok=True)
    destination_path = uploaded_files_dir / file.filename
    shutil.move(str(file_path), str(destination_path))
    
    logger.info(f"File uploaded successfully: {destination_path}")
    
    return {
        "filename": file.filename,
        "size": file.size,
        "location": str(destination_path)
    }

from fastapi import Request

@app.post("/ask/")
async def ask_question(request: Request):
    """
    Ask a question about the uploaded PDF
    """
    try:
        body = await request.json()
        file_path = body.get("file_path")
        question = body.get("question")
        
        if not file_path or not question:
            raise HTTPException(status_code=400, detail="file_path and question are required")
        
        pdf_path = Path(file_path)
        if not pdf_path.exists():
            raise HTTPException(status_code=404, detail="PDF file not found")
        
        # Get answer from RAG system
        answer = run_rag(str(pdf_path), question)
        
        return {"question": question, "answer": answer}
    except Exception as e:
        logger.error(f"Error processing question: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Error processing question: {str(e)}")

# Note: Authentication and database endpoints removed for simplified version

@app.get("/")
async def health_check():
    return {"status": "healthy"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)