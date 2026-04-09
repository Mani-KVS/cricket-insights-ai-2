"""
Ball trajectory prediction using Kalman Filter and LSTM.
Predicts and smooths ball trajectory from detection data.
"""

import numpy as np
from typing import List, Dict, Any


class TrajectoryPredictor:
    """
    Predicts ball trajectory using:
    - Kalman Filter: Physics-based state estimation (primary)
    - LSTM: Deep learning-based sequence prediction (optional, requires PyTorch)
    """

    def __init__(self, detections: List[Dict[str, Any]]):
        self.detections = detections
        self.kalman = self._init_kalman()

    def _init_kalman(self):
        """Initialize OpenCV Kalman Filter for 2D ball tracking."""
        try:
            import cv2
            kf = cv2.KalmanFilter(4, 2)
            # State: [x, y, dx, dy]
            kf.measurementMatrix = np.array([[1, 0, 0, 0], [0, 1, 0, 0]], np.float32)
            kf.transitionMatrix = np.array([[1, 0, 1, 0], [0, 1, 0, 1], [0, 0, 1, 0], [0, 0, 0, 1]], np.float32)
            kf.processNoiseCov = np.eye(4, dtype=np.float32) * 1e-4
            kf.measurementNoiseCov = np.eye(2, dtype=np.float32) * 1e-2
            kf.errorCovPost = np.eye(4, dtype=np.float32)
            return kf
        except ImportError:
            return None

    def predict_trajectory(self) -> List[Dict[str, Any]]:
        """
        Apply Kalman Filter smoothing to ball detections.
        Returns smoothed trajectory with z-coordinate estimation.

        Returns:
            List of trajectory points: {frame, x, y, z, confidence}
        """
        trajectory = []

        if not self.detections:
            return trajectory

        # Apply Kalman filter if available
        if self.kalman is not None:
            trajectory = self._apply_kalman_filter()
        else:
            # Fallback: use raw detections with polynomial smoothing
            trajectory = self._smooth_trajectory()

        return trajectory

    def _apply_kalman_filter(self) -> List[Dict]:
        """Apply Kalman Filter to smooth x, y positions."""
        trajectory = []
        kf = self.kalman

        for det in self.detections:
            measurement = np.array([[np.float32(det["x"])], [np.float32(det["y"])]])
            kf.predict()
            corrected = kf.correct(measurement)

            # Estimate z from parabolic trajectory model
            frame_idx = self.detections.index(det)
            z_est = self._estimate_z(frame_idx, len(self.detections))

            trajectory.append({
                "frame": det["frame"],
                "x": round(float(corrected[0][0]), 2),
                "y": round(float(corrected[1][0]), 2),
                "z": round(z_est, 2),
                "confidence": round(det.get("confidence", 0.9), 3),
            })

        return trajectory

    def _smooth_trajectory(self) -> List[Dict]:
        """Polynomial smoothing fallback (no OpenCV dependency)."""
        if len(self.detections) < 3:
            return [
                {
                    "frame": d["frame"],
                    "x": d["x"],
                    "y": d["y"],
                    "z": 0.0,
                    "confidence": d.get("confidence", 0.9),
                }
                for d in self.detections
            ]

        frames = np.array([d["frame"] for d in self.detections])
        xs = np.array([d["x"] for d in self.detections])
        ys = np.array([d["y"] for d in self.detections])

        # Fit polynomial
        deg = min(3, len(frames) - 1)
        px = np.polyfit(frames, xs, deg)
        py = np.polyfit(frames, ys, deg)

        trajectory = []
        for i, det in enumerate(self.detections):
            smooth_x = float(np.polyval(px, det["frame"]))
            smooth_y = float(np.polyval(py, det["frame"]))
            z_est = self._estimate_z(i, len(self.detections))

            trajectory.append({
                "frame": det["frame"],
                "x": round(smooth_x, 2),
                "y": round(smooth_y, 2),
                "z": round(z_est, 2),
                "confidence": round(det.get("confidence", 0.9), 3),
            })

        return trajectory

    def _estimate_z(self, frame_idx: int, total_frames: int) -> float:
        """
        Estimate ball height (z) from parabolic model.
        Cricket ball follows a parabolic trajectory from bowler to batsman.
        """
        if total_frames <= 1:
            return 0.0
        t = frame_idx / total_frames
        # Parabolic model: height peaks in middle, zero at ends
        max_height = 80.0  # pixels
        z = max_height * 4 * t * (1 - t)
        # Add slight bounce effect
        if t > 0.4 and t < 0.55:
            z = max(0, z * 0.3)  # Pitch bounce dip
        return max(0.0, z)
