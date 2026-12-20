from sqlalchemy import create_engine, Column, Integer, String, Float, DateTime, Text, Boolean
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
from datetime import datetime
import os

# Database configuration
DATABASE_URL = "sqlite:///../data/database.db"
engine = create_engine(DATABASE_URL, connect_args={"check_same_thread": False})
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()

# Database Models
class AnalysisResult(Base):
    __tablename__ = "analysis_results"
    
    id = Column(Integer, primary_key=True, index=True)
    image_path = Column(String, nullable=False)
    analysis_type = Column(String, nullable=False)  # "measurement" or "detection"
    timestamp = Column(DateTime, default=datetime.utcnow)
    
    # Measurement results
    estimated_length = Column(Float, nullable=True)
    pixel_distance = Column(Float, nullable=True)
    error_value = Column(Float, nullable=True)
    confidence_score = Column(Float, nullable=True)
    
    # Detection results
    defects_detected = Column(Integer, default=0)
    defect_locations = Column(Text, nullable=True)  # JSON string
    defect_types = Column(Text, nullable=True)  # JSON string
    
    # Processing metadata
    processing_time = Column(Float, nullable=True)
    image_dimensions = Column(String, nullable=True)
    notes = Column(Text, nullable=True)

class ProcessingLog(Base):
    __tablename__ = "processing_logs"
    
    id = Column(Integer, primary_key=True, index=True)
    analysis_id = Column(Integer, nullable=False)
    log_level = Column(String, nullable=False)  # "info", "warning", "error"
    message = Column(Text, nullable=False)
    timestamp = Column(DateTime, default=datetime.utcnow)

class MeasurementSettings(Base):
    __tablename__ = "measurement_settings"

    id = Column(Integer, primary_key=True)
    roi_x = Column(Integer)
    roi_y = Column(Integer)
    roi_width = Column(Integer)
    roi_height = Column(Integer)
    updated_at = Column(DateTime, default=datetime.utcnow)

# Dependency to get database session
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

# Database models for import
database_models = [AnalysisResult, ProcessingLog]



