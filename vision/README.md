# Vision Module — PhishLens

Handles all computer vision tasks: screenshot capture, logo detection, login form detection, and visual similarity scoring.

## Setup
```bash
pip install -r requirements.txt
playwright install chromium
```

## Usage
```bash
python analyze.py --url "https://suspicious-site.com"
```

## Module Structure
- `screenshotter/` — Headless browser screenshot capture
- `logo_detector/` — YOLOv8 / template matching for brand logos
- `form_detector/` — Login form detection (DOM + CV)
- `similarity/` — Perceptual hash + SSIM comparison
- `models/` — Trained model weights
- `tests/` — Unit tests
