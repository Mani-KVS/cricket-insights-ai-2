"""
Video processing utilities using OpenCV for frame extraction.
"""

import cv2
import numpy as np
import os
from typing import List, Tuple


class VideoProcessor:
    """Extracts and preprocesses frames from cricket match videos."""

    def __init__(self, video_path: str):
        if not os.path.exists(video_path):
            raise FileNotFoundError(f"Video not found: {video_path}")
        self.video_path = video_path
        self.cap = cv2.VideoCapture(video_path)
        if not self.cap.isOpened():
            raise ValueError(f"Could not open video: {video_path}")
        self.fps = self.cap.get(cv2.CAP_PROP_FPS)
        self.total_frames = int(self.cap.get(cv2.CAP_PROP_FRAME_COUNT))
        self.width = int(self.cap.get(cv2.CAP_PROP_FRAME_WIDTH))
        self.height = int(self.cap.get(cv2.CAP_PROP_FRAME_HEIGHT))

    def extract_frames(self, frame_rate: int = 5) -> List[Tuple[int, np.ndarray]]:
        """
        Extract frames at the specified frame rate.

        Args:
            frame_rate: Extract 1 frame every N frames

        Returns:
            List of (frame_index, frame_array) tuples
        """
        frames = []
        frame_idx = 0

        while self.cap.isOpened():
            ret, frame = self.cap.read()
            if not ret:
                break
            if frame_idx % frame_rate == 0:
                frames.append((frame_idx, frame))
            frame_idx += 1

        self.cap.release()
        return frames

    def extract_frame_at(self, frame_number: int) -> np.ndarray | None:
        """Extract a specific frame by frame number."""
        self.cap.set(cv2.CAP_PROP_POS_FRAMES, frame_number)
        ret, frame = self.cap.read()
        return frame if ret else None

    def get_video_info(self) -> dict:
        """Return video metadata."""
        return {
            "fps": self.fps,
            "total_frames": self.total_frames,
            "width": self.width,
            "height": self.height,
            "duration_seconds": self.total_frames / self.fps if self.fps > 0 else 0,
        }

    def __del__(self):
        if hasattr(self, 'cap') and self.cap.isOpened():
            self.cap.release()
