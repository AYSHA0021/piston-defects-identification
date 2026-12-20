
from fastapi import APIRouter, UploadFile, File, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import List, Optional
import cv2
import numpy as np
import os
import json
from datetime import datetime
import time

from app.database import get_db, AnalysisResult, ProcessingLog
from app.services.measurement_service import MeasurementService

router = APIRouter()

class MeasurementRequest(BaseModel):
    start_row: int = 500
    end_row: int = 1200
    start_col: int = 1000
    end_col: int = 3100
    increment: int = 1
    reference_length: float = 24960  # µm
    points: List[int] = [1100, 2100, 2700]
    window_size: int = 50

class MeasurementResponse(BaseModel):
    success: bool
    estimated_length: Optional[float] = None
    pixel_distance: Optional[float] = None
    error_value: Optional[float] = None
    confidence_score: Optional[float] = None
    processing_time: Optional[float] = None
    message: str

class TwoImageMeasurementResponse(BaseModel):
    success: bool
    message: str
    reference: dict
    test: dict
    processing_time: float

@router.post("/analyze", response_model=MeasurementResponse)
async def analyze_image(
    file: UploadFile = File(...),
    request: MeasurementRequest = None,
    db: Session = Depends(get_db)
):
    """
    Analyze uploaded image for dimensional measurement
    """
    if request is None:
        request = MeasurementRequest()
    
    try:
        # Save uploaded file
        upload_dir = "../../data/images"
        os.makedirs(upload_dir, exist_ok=True)
        
        timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
        filename = f"measurement_{timestamp}_{file.filename}"
        file_path = os.path.join(upload_dir, filename)
        
        with open(file_path, "wb") as buffer:
            content = await file.read()
            buffer.write(content)
        
        # Process image
        start_time = time.time()
        measurement_service = MeasurementService()
        
        result = measurement_service.process_image(
            image_path=file_path,
            start_row=request.start_row,
            end_row=request.end_row,
            start_col=request.start_col,
            end_col=request.end_col,
            increment=request.increment,
            reference_length=request.reference_length
        )
        
        processing_time = time.time() - start_time
        
        # Save to database
        analysis_result = AnalysisResult(
            image_path=file_path,
            analysis_type="measurement",
            estimated_length=result.get("estimated_length"),
            pixel_distance=result.get("pixel_distance"),
            error_value=result.get("error_value"),
            confidence_score=result.get("confidence_score"),
            processing_time=processing_time,
            image_dimensions=f"{result.get('image_width')}x{result.get('image_height')}"
        )
        
        db.add(analysis_result)
        db.commit()
        db.refresh(analysis_result)
        
        # Log processing
        log_entry = ProcessingLog(
            analysis_id=analysis_result.id,
            log_level="info",
            message=f"Measurement analysis completed successfully. Estimated length: {result.get('estimated_length')} µm"
        )
        db.add(log_entry)
        db.commit()
        
        return MeasurementResponse(
            success=True,
            estimated_length=result.get("estimated_length"),
            pixel_distance=result.get("pixel_distance"),
            error_value=result.get("error_value"),
            confidence_score=result.get("confidence_score"),
            processing_time=processing_time,
            message="Analysis completed successfully"
        )
        
    except Exception as e:
        # Log error
        if 'analysis_result' in locals():
            log_entry = ProcessingLog(
                analysis_id=analysis_result.id,
                log_level="error",
                message=f"Measurement analysis failed: {str(e)}"
            )
            db.add(log_entry)
            db.commit()
        
        raise HTTPException(status_code=500, detail=f"Analysis failed: {str(e)}")

@router.post("/measure", response_model=TwoImageMeasurementResponse)
async def measure_with_reference(
    reference_image: UploadFile = File(...),
    test_image: UploadFile = File(...),
    request: MeasurementRequest = None,
    db: Session = Depends(get_db)
):
    """
    Two‑image measurement:
    - reference_image: used to compute pixel→micron ratios (calibration)
    - test_image: measured using those ratios
    """
    if request is None:
        request = MeasurementRequest()

    try:
        upload_dir = "../../data/images"
        os.makedirs(upload_dir, exist_ok=True)

        timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")

        # Save reference image
        ref_filename = f"reference_{timestamp}_{reference_image.filename}"
        ref_path = os.path.join(upload_dir, ref_filename)
        with open(ref_path, "wb") as buffer:
            buffer.write(await reference_image.read())

        # Save test image
        test_filename = f"test_{timestamp}_{test_image.filename}"
        test_path = os.path.join(upload_dir, test_filename)
        with open(test_path, "wb") as buffer:
            buffer.write(await test_image.read())

        start_time = time.time()
        measurement_service = MeasurementService()

        # 1) Calibration on reference image → get pixel_distance_ratios
        calib_result = measurement_service.calibrate(
            image_path=ref_path,
            start_row=request.start_row,
            end_row=request.end_row,
            start_col=request.start_col,
            end_col=request.end_col,
            increment=request.increment,
            reference_length=request.reference_length,
        )
        ratio_array = calib_result["pixel_distance_ratios"]

        # 2) Measurement on test image for specific points using calibration ratios
        test_result = measurement_service.measure_points(
            image_path=test_path,
            ratio_array=ratio_array,
            points=request.points,
            window_size=request.window_size,
            start_row=request.start_row,
            end_row=request.end_row,
            start_col=request.start_col,
            end_col=request.end_col,
            increment=request.increment,
            reference_length=request.reference_length,
        )

        processing_time = time.time() - start_time

        # Derive a single representative summary for DB storage (average of representative values)
        representative_values = [
            p["representative_value"] for p in test_result.get("points", []) if p["representative_value"] is not None
        ]
        estimated_summary = float(np.mean(representative_values)) if representative_values else None

        # Save only the TEST measurement summary as an AnalysisResult
        analysis_result = AnalysisResult(
            image_path=test_path,
            analysis_type="measurement",
            estimated_length=estimated_summary,
            pixel_distance=None,
            error_value=None if estimated_summary is None else estimated_summary - request.reference_length,
            confidence_score=None,
            processing_time=processing_time,
            image_dimensions=f"{test_result.get('image_width')}x{test_result.get('image_height')}",
            notes=f"Measured using reference image: {ref_path}",
        )
        db.add(analysis_result)
        db.commit()
        db.refresh(analysis_result)

        # Log
        log_entry = ProcessingLog(
            analysis_id=analysis_result.id,
            log_level="info",
            message=(
                f"Two-image measurement completed. "
                f"Estimated length: {test_result.get('estimated_length')} µm "
                f"using reference {ref_path}"
            ),
        )
        db.add(log_entry)
        db.commit()

        return TwoImageMeasurementResponse(
            success=True,
            message="Two-image measurement completed successfully",
            processing_time=processing_time,
            reference={
                "image_path": ref_path,
                "image_width": calib_result.get("image_width"),
                "image_height": calib_result.get("image_height"),
                "pixel_distance_ratios": [float(x) for x in ratio_array.tolist()],
            },
            test={
                "image_path": test_path,
                "points": test_result.get("points"),
                "image_width": test_result.get("image_width"),
                "image_height": test_result.get("image_height"),
            },
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Two-image measurement failed: {str(e)}")
        
@router.get("/calibrate")
async def calibrate_reference():
    """
    Calibrate reference measurements (placeholder for calibration process)
    """
    return {"message": "Calibration endpoint - implement reference image processing"}
