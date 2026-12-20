from fastapi import APIRouter, UploadFile, File, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import Optional
import os
import json
from datetime import datetime
import time
from pathlib import Path
from app.database import get_db, AnalysisResult, ProcessingLog
from app.services.detection_service import DetectionService

router = APIRouter()
detector = DetectionService()

@router.post("/analyze")
async def analyze_defects(
    file: Optional[UploadFile] = File(None),
    file_path: Optional[str] = None,
    db: Session = Depends(get_db),
):
    """
    Analyze an image for defects/rust using YOLO.
    Accepts either an uploaded file or a file_path on disk (for Electron).
    """
    if file is None and not file_path:
        raise HTTPException(status_code=400, detail="Provide either an uploaded file or file_path")

    try:
        upload_dir: Path = detector.input_root
        #os.makedirs(upload_dir, exist_ok=True)

        # Decide source path
        if file is not None:
            timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
            safe_name = file.filename.replace(" ", "_")
            filename = f"detection_{timestamp}_{safe_name}"

            #filename = f"detection_{timestamp}_{file.filename}"
            #saved_path = os.path.join(upload_dir, filename)
            saved_path = upload_dir / filename
            with open(saved_path, "wb") as buffer:
                buffer.write(await file.read())
        else:
            saved_path = file_path
            if not os.path.exists(saved_path):
                raise HTTPException(status_code=400, detail=f"file_path not found: {saved_path}")
        
        saved_path = saved_path.resolve()
        saved_path_str = str(saved_path)
        start = time.time()
        detection_service = DetectionService()
        result = detection_service.process_image(saved_path_str)
        processing_time = time.time() - start

        # Save to DB
        analysis_result = AnalysisResult(
            image_path=saved_path_str,
            analysis_type="detection",
            defects_detected=result.get("defects_detected", 0),
            defect_locations=json.dumps(result.get("defect_locations", [])),
            defect_types=json.dumps(result.get("defect_types", [])),
            confidence_score=max(result.get("confidence_scores", [0]) or [0]),
            processing_time=processing_time,
            image_dimensions=f"{result.get('image_width')}x{result.get('image_height')}",
        )
        db.add(analysis_result)
        db.commit()
        db.refresh(analysis_result)

        # Log
        log_entry = ProcessingLog(
            analysis_id=analysis_result.id,
            log_level="info",
            message=f"Detection completed. Found {result.get('defects_detected', 0)} defects",
        )
        db.add(log_entry)
        db.commit()

        return {
            "success": True,
            "processing_time": processing_time,
            "image_width": result.get("image_width"),
            "image_height": result.get("image_height"),
            "defects_detected": result.get("defects_detected"),
            "defect_locations": result.get("defect_locations"),
            "defect_types": result.get("defect_types"),
            "confidence_scores": result.get("confidence_scores"),
            "model_path": result.get("model_name"),
        }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Detection failed: {str(e)}")


@router.get("/model-info")
async def get_model_info():
    """
    Return information about the loaded YOLO model.
    """
    try:
        detection_service = DetectionService()
        return detection_service.get_model_info()
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to get model info: {str(e)}")

