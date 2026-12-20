from fastapi import FastAPI, File, UploadFile, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
import uvicorn
import os
import sys
from pathlib import Path

# Add the backend directory to Python path
backend_dir = Path(__file__).parent
sys.path.append(str(backend_dir))

from app.api import measurement, history, detection
from app.database import engine, Base

# Create database tables
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Metal Rod Analyzer API",
    description="API for dimensional measurement and defect detection",
    version="1.0.0"
)

# CORS middleware for Electron communication
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, specify exact origins
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include API routers
app.include_router(measurement.router, prefix="/api/measurement", tags=["measurement"])
app.include_router(history.router, prefix="/api/history", tags=["history"])
app.include_router(detection.router, prefix="/api/detection", tags=["detection"])

@app.get("/")
async def root():
    return {"message": "Metal Rod Analyzer API", "status": "running"}

@app.get("/health")
async def health_check():
    return {"status": "healthy", "service": "metal-rod-analyzer"}

if __name__ == "__main__":
    # Ensure data directories exist
    os.makedirs("../data/images", exist_ok=True)
    os.makedirs("../data/results", exist_ok=True)
    
    uvicorn.run(
        "main:app",
        host="127.0.0.1",
        port=8000,
        reload=True,
        log_level="info"
    )



