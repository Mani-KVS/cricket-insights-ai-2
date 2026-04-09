# Cricket Analytics - Python FastAPI Backend

AI-powered cricket match analysis using YOLOv8, DeepSORT, and Kalman Filter.

## Setup

### Requirements
- Python 3.10+
- CUDA-compatible GPU (recommended for real-time analysis)

### Installation

```bash
# Install Python dependencies
pip install -r requirements.txt

# For GPU support (recommended)
pip install torch torchvision --index-url https://download.pytorch.org/whl/cu118

# Run the backend server
python main.py
```

### Running on Google Colab

```python
# Install dependencies
!pip install fastapi uvicorn python-multipart opencv-python ultralytics yt-dlp deep-sort-realtime torch torchvision

# Clone/upload the backend folder to Colab
# Then run:
!python main.py
```

## Architecture

```
backend/
├── main.py              # FastAPI app + endpoints
├── utils/
│   ├── video_processor.py    # OpenCV frame extraction
│   ├── ball_tracker.py       # YOLOv8 + DeepSORT tracking
│   ├── event_detector.py     # Cricket event detection
│   ├── trajectory_predictor.py  # Kalman Filter smoothing
│   └── yt_downloader.py      # yt-dlp YouTube downloader
├── models/              # YOLOv8 model weights (.pt files)
└── uploads/             # Temporary video storage
```

## AI Pipeline

1. **Video input**: File upload or YouTube URL (yt-dlp)
2. **Frame extraction**: OpenCV at 5fps
3. **Ball detection**: YOLOv8n (fine-tuned for cricket ball)
4. **Tracking**: DeepSORT (primary) or Optical Flow (fallback)
5. **Event detection**: Velocity + displacement analysis
6. **Trajectory prediction**: Kalman Filter smoothing + z-estimation
7. **Analytics generation**: Wagon wheel, over data, model metrics

## Notes

- When the Python backend is not running, the Node.js API server runs a **simulation mode** that generates realistic match data from the video metadata
- For production use, run the Python backend and set `PYTHON_API_URL=http://localhost:8000` in your environment
- YOLOv8 model weights for cricket ball detection should be placed in `models/yolov8_cricket_ball.pt`
