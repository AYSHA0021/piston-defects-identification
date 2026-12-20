import subprocess
import uuid
import json
import os
from pathlib import Path
from typing import Dict, Any
import sys

class DetectionService:
    """
    YOLOv9-based defect detection service (CLI driven)
    """

    def __init__(self):
        backend_root = Path(__file__).resolve().parents[2]  # backend/
        project_root = backend_root.parent                 # project-root/

        self.yolov9_dir = backend_root / "yolov9"
        self.weights = self.yolov9_dir / "weights" / "best.pt"

        self.data_root = project_root / "data"
        self.output_root = self.data_root / "detections"
        self.input_root = self.data_root / "images"

        self.output_root.mkdir(parents=True, exist_ok=True)
        self.input_root.mkdir(parents=True, exist_ok=True)

        if not self.weights.exists():
            raise FileNotFoundError(f"YOLOv9 weights not found: {self.weights}")

    def get_model_info(self):
        return {
            "model_type": "YOLOv9 (CLI)",
            "model_loaded": True,
            "weights_path": str(self.weights),
            "classes": ["defected"],  # hardcode or load from yaml later
            "model_size": self.weights.stat().st_size if self.weights.exists() else 0
        }
    def process_image(self, image_path: str) -> Dict[str, Any]:
        image_path = os.path.abspath(image_path)

        if not os.path.exists(image_path):
            raise FileNotFoundError(image_path)

        run_id = f"rod_{uuid.uuid4().hex[:8]}"
        output_dir = self.output_root / run_id

        cmd = [
            sys.executable,
            "detect.py",
            "--weights", str(self.weights),
            "--source", str(image_path),
            "--project", str(self.output_root),
            "--name", run_id,
            "--exist-ok",
            "--device", "cpu",
            "--save-txt",
            "--save-conf"
        ]

        result = subprocess.run(
            cmd,
            cwd=self.yolov9_dir,
            stdout=subprocess.PIPE,
            stderr=subprocess.PIPE,
            text=True
        )

        if result.returncode != 0:
            raise RuntimeError(
                f"YOLO failed (code {result.returncode})\n"
                f"STDOUT:\n{result.stdout}\n"
                f"STDERR:\n{result.stderr}"
            )

        label_dir = output_dir / "labels"

        detections = []
        if label_dir.exists():
            for txt in label_dir.glob("*.txt"):
                with open(txt) as f:
                    for line in f:
                        cls, x, y, w, h, conf = map(float, line.split())
                        detections.append({
                            "class_id": int(cls),
                            "confidence": conf,
                            "x_center": x,
                            "y_center": y,
                            "width": w,
                            "height": h
                        })

        return {
            "run_id": run_id,
            "defects_detected": len(detections),
            "detections": detections,
            "output_dir": str(output_dir)
        }
