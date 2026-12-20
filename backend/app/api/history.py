from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime, timedelta

from app.database import get_db, AnalysisResult, ProcessingLog

router = APIRouter()

class HistoryItem(BaseModel):
    id: int
    image_path: str
    analysis_type: str
    timestamp: datetime
    estimated_length: Optional[float] = None
    defects_detected: Optional[int] = None
    processing_time: Optional[float] = None
    confidence_score: Optional[float] = None

class HistoryResponse(BaseModel):
    items: List[HistoryItem]
    total_count: int
    page: int
    page_size: int

@router.get("/", response_model=HistoryResponse)
async def get_history(
    page: int = Query(1, ge=1),
    page_size: int = Query(10, ge=1, le=100),
    analysis_type: Optional[str] = Query(None),
    days_back: Optional[int] = Query(None),
    db: Session = Depends(get_db)
):
    """
    Get analysis history with pagination and filtering
    """
    try:
        query = db.query(AnalysisResult)
        
        # Filter by analysis type
        if analysis_type:
            query = query.filter(AnalysisResult.analysis_type == analysis_type)
        
        # Filter by date range
        if days_back:
            start_date = datetime.utcnow() - timedelta(days=days_back)
            query = query.filter(AnalysisResult.timestamp >= start_date)
        
        # Get total count
        total_count = query.count()
        
        # Apply pagination
        offset = (page - 1) * page_size
        results = query.order_by(AnalysisResult.timestamp.desc()).offset(offset).limit(page_size).all()
        
        # Convert to response format
        items = []
        for result in results:
            items.append(HistoryItem(
                id=result.id,
                image_path=result.image_path,
                analysis_type=result.analysis_type,
                timestamp=result.timestamp,
                estimated_length=result.estimated_length,
                defects_detected=result.defects_detected,
                processing_time=result.processing_time,
                confidence_score=result.confidence_score
            ))
        
        return HistoryResponse(
            items=items,
            total_count=total_count,
            page=page,
            page_size=page_size
        )
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to retrieve history: {str(e)}")

@router.get("/stats")
async def get_statistics(db: Session = Depends(get_db)):
    """
    Get analysis statistics
    """
    try:
        total_analyses = db.query(AnalysisResult).count()
        measurement_count = db.query(AnalysisResult).filter(AnalysisResult.analysis_type == "measurement").count()
        detection_count = db.query(AnalysisResult).filter(AnalysisResult.analysis_type == "detection").count()
        
        # Get recent activity (last 7 days)
        week_ago = datetime.utcnow() - timedelta(days=7)
        recent_analyses = db.query(AnalysisResult).filter(AnalysisResult.timestamp >= week_ago).count()
        
        return {
            "total_analyses": total_analyses,
            "measurement_analyses": measurement_count,
            "detection_analyses": detection_count,
            "recent_analyses": recent_analyses,
            "last_updated": datetime.utcnow()
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to get statistics: {str(e)}")

@router.delete("/{analysis_id}")
async def delete_analysis(analysis_id: int, db: Session = Depends(get_db)):
    """
    Delete a specific analysis result
    """
    try:
        result = db.query(AnalysisResult).filter(AnalysisResult.id == analysis_id).first()
        if not result:
            raise HTTPException(status_code=404, detail="Analysis not found")
        
        # Delete associated logs
        db.query(ProcessingLog).filter(ProcessingLog.analysis_id == analysis_id).delete()
        
        # Delete the analysis result
        db.delete(result)
        db.commit()
        
        return {"message": "Analysis deleted successfully"}
        
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=f"Failed to delete analysis: {str(e)}")



