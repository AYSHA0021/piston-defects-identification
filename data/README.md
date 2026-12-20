# Data Directory Structure

This directory contains all local data for the Metal Rod Analyzer application.

## Directory Structure

```
data/
├── images/          # Uploaded images
│   ├── measurement/ # Images for dimensional measurement
│   └── detection/   # Images for defect detection
├── results/         # Processed results and outputs
│   ├── measurements/ # Measurement analysis results
│   └── detections/  # Detection analysis results
├── models/          # AI model files
│   └── rust_detection_model.pt  # YOLO model for defect detection
└── database.db      # SQLite database file
```

## Usage

- Images uploaded through the application are stored in the `images/` directory
- Analysis results are saved in the `results/` directory
- The SQLite database stores all analysis metadata and history
- AI models are stored in the `models/` directory

## Backup

It's recommended to backup this entire directory to preserve all analysis data and results.



