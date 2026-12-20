
import cv2
import numpy as np
import os
from typing import Dict, Any, Optional

class MeasurementService:
    """
    Service for dimensional measurement using OpenCV
    Integrates the existing measurement code
    """
    
    def __init__(self):
        self.default_params = {
            'start_row': 500,
            'end_row': 1200,
            'start_col': 1000,
            'end_col': 3100,
            'increment': 1,
            'reference_length': 24960  # µm
        }
    
    def _load_threshold(self, image_path: str):
        """Load image and return thresholded version plus dimensions."""
        image = cv2.imread(image_path)
        if image is None:
            raise ValueError(f"Could not load image: {image_path}")
        height, width = image.shape[:2]
        gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
        _, thresholded_image = cv2.threshold(gray, 100, 255, cv2.THRESH_BINARY)
        return thresholded_image, width, height

    def _pixel_distance_at_column(self, thresholded_image, col: int, start_row: int, end_row: int) -> Optional[int]:
        """Return pixel distance between first and last black pixel in a column slice."""
        column_pixels = thresholded_image[start_row:end_row, col]
        first_black_pixel = None
        last_black_pixel = None
        for row in range(column_pixels.shape[0]):
            if column_pixels[row] == 0:
                if first_black_pixel is None:
                    first_black_pixel = row
                last_black_pixel = row
        if first_black_pixel is None or last_black_pixel is None:
            return None
        return last_black_pixel - first_black_pixel + 1

    def calibrate(
        self,
        image_path: str,
        start_row: int = None,
        end_row: int = None,
        start_col: int = None,
        end_col: int = None,
        increment: int = None,
        reference_length: float = None,
    ) -> Dict[str, Any]:
        """
        Calibration pass: compute pixel_distance_ratios for each sampled column.
        """
        start_row = start_row or self.default_params['start_row']
        end_row = end_row or self.default_params['end_row']
        start_col = start_col or self.default_params['start_col']
        end_col = end_col or self.default_params['end_col']
        increment = increment or self.default_params['increment']
        reference_length = reference_length or self.default_params['reference_length']

        thresholded_image, width, height = self._load_threshold(image_path)
        ratios = []

        for col in range(start_col, end_col, increment):
            pdist = self._pixel_distance_at_column(thresholded_image, col, start_row, end_row)
            if pdist is not None:
                ratios.append(pdist / reference_length)

        return {
            "pixel_distance_ratios": np.array(ratios),
            "image_width": width,
            "image_height": height,
            "mode": "calibration",
        }

    def measure_points(
        self,
        image_path: str,
        ratio_array: np.ndarray,
        points: list,
        window_size: int,
        start_row: int = None,
        end_row: int = None,
        start_col: int = None,
        end_col: int = None,
        increment: int = None,
        reference_length: float = None,
    ) -> Dict[str, Any]:
        """
        Measure only specific points with a window around each point.
        For each point, compute measurements in [point-window_size, point+window_size],
        group by tens, pick the mode group, and return its average + sample count.
        """
        start_row = start_row or self.default_params['start_row']
        end_row = end_row or self.default_params['end_row']
        start_col = start_col or self.default_params['start_col']
        end_col = end_col or self.default_params['end_col']
        increment = increment or self.default_params['increment']
        reference_length = reference_length or self.default_params['reference_length']

        thresholded_image, width, height = self._load_threshold(image_path)

        results = []
        for point in points:
            window_start = max(start_col, point - window_size)
            window_end = min(end_col - 1, point + window_size)

            window_measurements = []
            for col in range(window_start, window_end + 1, increment):
                idx = (col - start_col) // increment
                if idx < 0 or idx >= len(ratio_array):
                    continue
                pdist = self._pixel_distance_at_column(thresholded_image, col, start_row, end_row)
                if pdist is None:
                    continue
                est_len = pdist / ratio_array[idx]
                window_measurements.append(est_len)

            if not window_measurements:
                results.append({
                    "point": point,
                    "window_start": window_start,
                    "window_end": window_end,
                    "representative_value": None,
                    "sample_count": 0,
                })
                continue

            # Group by tens
            buckets = {}
            for v in window_measurements:
                bucket = int(v // 10) * 10
                buckets.setdefault(bucket, []).append(v)

            # Pick mode bucket (highest frequency). In tie, pick the lowest bucket.
            mode_bucket = sorted(buckets.items(), key=lambda x: (-len(x[1]), x[0]))[0][0]
            mode_values = buckets[mode_bucket]
            representative = float(np.mean(mode_values))

            results.append({
                "point": point,
                "window_start": window_start,
                "window_end": window_end,
                "representative_value": representative,
                "sample_count": len(mode_values),
            })

        return {
            "points": results,
            "image_width": width,
            "image_height": height,
            "mode": "measurement_points",
        }
    
    def calibrate_reference(self, reference_image_path: str) -> np.ndarray:
        """
        Calibrate using a reference image
        """
        try:
            result = self.process_image(reference_image_path)
            return result["pixel_distance_ratios"]
        except Exception as e:
            raise Exception(f"Calibration failed: {str(e)}")
    
    def validate_image(self, image_path: str) -> bool:
        """
        Validate if image can be processed
        """
        try:
            image = cv2.imread(image_path)
            if image is None:
                return False
            
            height, width = image.shape[:2]
            # Check if image is large enough for processing
            if width < self.default_params['end_col'] or height < self.default_params['end_row']:
                return False
            
            return True
        except:
            return False

