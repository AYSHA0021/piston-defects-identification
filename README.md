<div align="center">

# 🔍 Piston Defects Identification for Quality Control in Automotive Manufacturing

**by Vision Nexus · Offline desktop app that measures a piston rod's size and finds rust defects from one photo.**

![Python](https://img.shields.io/badge/Python-3.10+-3776AB?logo=python&logoColor=white)
![OpenCV](https://img.shields.io/badge/OpenCV-4.8-5C3EE8?logo=opencv&logoColor=white)
![YOLO](https://img.shields.io/badge/YOLOv9-Defect%20Detection-00FFFF)
![FastAPI](https://img.shields.io/badge/FastAPI-0.104-009688?logo=fastapi&logoColor=white)
![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=black)
![Electron](https://img.shields.io/badge/Electron-Desktop-47848F?logo=electron&logoColor=white)
![SQLite](https://img.shields.io/badge/SQLite-History-003B57?logo=sqlite&logoColor=white)

🏆 **Top 10 of 187 teams — 7th place, AI Wrapper Competition, Indus AI Week 2026**

<img src="assets/dashboard_demo.gif" width="90%" alt="Factory dashboard prototype walkthrough">

<sub>Factory dashboard prototype (Figma): live preview → camera capture → latest results → inspection log → defect details.</sub>

</div>

---

## 📌 At a glance

| 📏 Size check | 🦠 Rust check | 🧪 Columns measured per photo | 💻 Runs | 🏆 Indus AI Week 2026 |
|:---:|:---:|:---:|:---:|:---:|
| within ±1 px (~±0.05 mm) of a 24.96 mm reference | YOLOv9, 0.66 – 0.82 confidence on clear defects | 2,100 | 100% offline, on a normal PC | 7th / 187 teams |

---

## ❗ The problem

In many auto-parts factories, piston rods and shafts are still checked **by hand gauge and by eye**.

- Tired eyes miss small rust spots and surface defects.
- One bad rod can get a **whole batch rejected** by the customer.
- There is **no saved record** of what was checked or what went wrong.

## ✅ The solution

One camera station, two checks, one photo:

1. 📸 **Camera takes a photo** of the rod.
2. 📏 **OpenCV measures its size** — column by column, against a calibrated reference.
3. 🦠 **YOLOv9 finds rust and surface defects** and draws boxes around them.
4. 💾 **Pass / fail is saved** in a local SQLite history, with the image.

No internet, no cloud bills — everything runs on the factory PC.

---

## 🧠 How it works

```mermaid
flowchart LR
    A[📸 Rod photo] --> B[Grey + binary threshold]
    B --> C[Scan every pixel column in the ROI]
    C --> D[First & last dark pixel = rod edges]
    D --> E[Pixel distance ÷ calibration ratio]
    E --> F[📏 Real length in µm]
    A --> G[YOLOv9 defect model]
    G --> H[🦠 Defect boxes + confidence]
    F --> I[(SQLite history)]
    H --> I
    I --> J[🖥️ Electron + React dashboard]
```

### 1 · Dimensional measurement (OpenCV)

- **Calibration:** a rod of known length (24,960 µm) is photographed. For each column in the region of interest, the app stores `ratio = pixel distance ÷ known length`.
- **Measurement:** on a new photo, each column's pixel distance is divided by that column's ratio, giving a length estimate **per column** (2,100 estimates per photo).
- **Robust reading:** in the app, the user picks check points. Around each point, readings are grouped into 10 µm bins and the **most common bin is averaged**, so one noisy column can't spoil the result.

<p align="center">
  <img src="assets/measurement_error.png" width="85%" alt="Error per column against a 24,960 µm reference">
  <br><em>Error per column across 2,100 columns: most columns read the exact reference length; the rest are off by only one pixel (~53 µm).</em>
</p>

### 2 · Rust / defect detection (YOLOv9)

- Custom YOLOv9 model trained on our own real piston-rod photos, one class: `defected`.
- Runs on **CPU only**, with saved boxes, labels and confidence scores.
- Confidence and NMS thresholds can be tuned from the Settings page.

<p align="center">
  <img src="assets/defect_detection.jpg" width="75%" alt="YOLOv9 defect detection on piston rods">
  <br><em>Detected defects on real rods (confidence 0.66 – 0.82).</em>
</p>

### 3 · Desktop app (Electron + React + FastAPI)

| Page | What it does |
|---|---|
| 🏠 Home | Quick actions and getting-started guide |
| 📏 Measurement | Upload calibration + test image, choose check points, see lengths |
| 🦠 Detection | Upload a rod photo, see defect boxes and confidence |
| 🗂️ History | Every past result from SQLite, with stats and delete |
| ⚙️ Settings | ROI, window size, confidence and NMS thresholds |

<sub>The factory dashboard prototype is shown in the demo at the top of this page.</sub>

---

## 🗂️ Project structure

```
piston-defects-identification/
├── backend/                      # Python FastAPI server (port 8000)
│   ├── main.py
│   ├── requirements.txt
│   └── app/
│       ├── api/                  # measurement, detection, history routes
│       ├── services/             # measurement_service.py, detection_service.py
│       └── database.py           # SQLAlchemy + SQLite
├── frontend/                     # Electron + React + Tailwind
│   ├── electron.js
│   └── src/pages/                # Home, Measurement, Detection, History, Settings
├── measurement/
│   └── dimensional_measurement.py   # standalone Phase 1 OpenCV script
├── data/                         # local images, results, model, database
└── assets/                       # images used in this README
```

---

## 🚀 Run it locally

**Needs:** Python 3.10+, Node.js 16+, Git

```bash
git clone https://github.com/AYSHA0021/piston-defects-identification.git
cd piston-defects-identification

# Windows
setup.bat
# Linux / Mac
chmod +x setup.sh && ./setup.sh
```

The trained defect weights are already in `backend/yolov9/weights/best.pt`. Add the official YOLOv9 code next to them:

```bash
cd backend
git clone https://github.com/WongKinYiu/yolov9.git yolov9_src
cp -r yolov9_src/* yolov9/      # Windows: xcopy /E yolov9_src yolov9\
cd ..
```

Start backend + desktop app together:

```bash
npm run dev
```

### Only want the measurement script?

```bash
pip install opencv-python numpy matplotlib
python measurement/dimensional_measurement.py --calib reference.jpg --test rod.jpg --length 24960
```

---

## 📡 API

| Method | Endpoint | Purpose |
|---|---|---|
| `POST` | `/api/measurement/analyze` | Measure one image |
| `POST` | `/api/measurement/measure` | Calibration image + test image → lengths at chosen points |
| `GET`  | `/api/measurement/calibrate` | Current calibration info |
| `POST` | `/api/detection/analyze` | Run YOLOv9 defect detection |
| `GET`  | `/api/detection/model-info` | Model details |
| `GET`  | `/api/history/` · `/api/history/stats` | Past results and summary |
| `DELETE` | `/api/history/{id}` | Delete a result |

---

## 🛣️ Roadmap

- [ ] Fixed camera rig with controlled lighting for steadier thresholds
- [ ] More defect classes (scratch, dent, pitting) and a larger dataset
- [ ] Live camera feed instead of photo upload
- [ ] Pass / fail rules per part type, exported as a shift report

---

## 👩‍💻 Author

**Aysha** — Founder, Vision Nexus · AI Engineer

[LinkedIn](https://www.linkedin.com/in/aysha-nazir-1bab46265/) · [GitHub](https://github.com/AYSHA0021)
