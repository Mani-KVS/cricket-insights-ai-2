"""
Cricket event detection from ball tracking data.
Detects boundaries, wickets, runs scored, etc.
"""

import numpy as np
import math
from typing import List, Dict, Any


class EventDetector:
    """
    Detects cricket events from ball trajectory and tracking data.
    Uses velocity, displacement, and frame-to-frame analysis.
    """

    # Velocity thresholds for boundary detection
    BOUNDARY_VELOCITY_THRESHOLD = 15.0  # pixels/frame
    WICKET_VELOCITY_THRESHOLD = 50.0
    SIX_DISTANCE_THRESHOLD = 450  # pixels from pitch center
    FOUR_DISTANCE_THRESHOLD = 350

    def __init__(self, detections: List[Dict[str, Any]]):
        self.detections = detections
        self.events = []
        self.over_data = []
        self._analyze()

    def _analyze(self):
        """Analyze ball trajectory to detect events."""
        if len(self.detections) < 2:
            return

        deliveries = self._segment_deliveries()

        balls = 0
        runs = 0
        fours = 0
        sixes = 0
        ones = 0
        twos = 0
        threes = 0
        wickets = 0
        extras = 0

        for delivery in deliveries:
            if not delivery:
                continue

            balls += 1
            event_type, run_value = self._classify_delivery(delivery)

            if event_type == "six":
                sixes += 1
                runs += 6
            elif event_type == "four":
                fours += 1
                runs += 4
            elif event_type == "three":
                threes += 1
                runs += 3
            elif event_type == "two":
                twos += 1
                runs += 2
            elif event_type == "one":
                ones += 1
                runs += 1
            elif event_type == "wicket":
                wickets += 1
            elif event_type == "dot":
                pass

            self.events.append({
                "ball": balls,
                "type": event_type,
                "runs": run_value,
            })

        # Build over data
        self.over_data = self._build_over_data()
        self._summary = {
            "total_balls": balls,
            "runs": runs,
            "fours": fours,
            "sixes": sixes,
            "ones": ones,
            "twos": twos,
            "threes": threes,
            "wickets": wickets,
            "extras": extras,
            "summary": f"{runs} runs, {wickets} wickets in {balls} balls",
            "over_data": self.over_data,
        }

    def _segment_deliveries(self) -> List[List[Dict]]:
        """Segment detection data into individual deliveries based on velocity patterns."""
        deliveries = []
        current_delivery = []
        prev_frame = None

        for det in self.detections:
            if prev_frame is None:
                current_delivery.append(det)
                prev_frame = det["frame"]
                continue

            frame_gap = det["frame"] - prev_frame

            # Large gap = new delivery
            if frame_gap > 90:
                if current_delivery:
                    deliveries.append(current_delivery)
                current_delivery = [det]
            else:
                current_delivery.append(det)

            prev_frame = det["frame"]

        if current_delivery:
            deliveries.append(current_delivery)

        return deliveries

    def _classify_delivery(self, delivery: List[Dict]) -> tuple:
        """Classify a delivery as six/four/wicket/run/dot."""
        if len(delivery) < 2:
            return "dot", 0

        # Calculate velocity and displacement
        start = delivery[0]
        end = delivery[-1]

        dx = end["x"] - start["x"]
        dy = end["y"] - start["y"]
        displacement = math.sqrt(dx**2 + dy**2)

        # Compute average velocity
        velocities = []
        for i in range(1, len(delivery)):
            vx = delivery[i]["x"] - delivery[i-1]["x"]
            vy = delivery[i]["y"] - delivery[i-1]["y"]
            v = math.sqrt(vx**2 + vy**2)
            velocities.append(v)

        max_velocity = max(velocities) if velocities else 0
        avg_velocity = sum(velocities) / len(velocities) if velocities else 0

        # Classification logic
        if displacement > self.SIX_DISTANCE_THRESHOLD and max_velocity > self.BOUNDARY_VELOCITY_THRESHOLD:
            return "six", 6
        elif displacement > self.FOUR_DISTANCE_THRESHOLD and max_velocity > self.BOUNDARY_VELOCITY_THRESHOLD * 0.8:
            return "four", 4
        elif max_velocity > self.WICKET_VELOCITY_THRESHOLD and displacement < 50:
            return "wicket", 0
        elif displacement > 200:
            return "three", 3
        elif displacement > 120:
            return "two", 2
        elif displacement > 50:
            return "one", 1
        else:
            return "dot", 0

    def _build_over_data(self) -> List[Dict]:
        """Build over-by-over breakdown."""
        over_data = []
        current_over = 1
        over_runs = 0
        over_wickets = 0
        over_balls = 0

        for event in self.events:
            over_balls += 1
            over_runs += event.get("runs", 0)
            if event.get("type") == "wicket":
                over_wickets += 1

            if over_balls >= 6:
                over_data.append({
                    "over": current_over,
                    "runs": over_runs,
                    "wickets": over_wickets,
                    "balls": over_balls,
                })
                current_over += 1
                over_runs = 0
                over_wickets = 0
                over_balls = 0

        if over_balls > 0:
            over_data.append({
                "over": current_over,
                "runs": over_runs,
                "wickets": over_wickets,
                "balls": over_balls,
            })

        return over_data

    def detect_events(self) -> Dict[str, Any]:
        """Return the full event summary."""
        return self._summary

    def generate_wagon_wheel(self) -> List[Dict]:
        """
        Generate wagon wheel data from detected events.
        Returns list of shots with angle, distance, and run value.
        """
        wagon_wheel = []

        for i, event in enumerate(self.events):
            if event["type"] in ("dot", "wicket"):
                continue

            # Estimate shot direction from detection trajectory
            if i < len(self.detections):
                det = self.detections[i]
                center_x = 400  # Pitch center X
                center_y = 300  # Pitch center Y

                dx = det["x"] - center_x
                dy = det["y"] - center_y
                angle = math.degrees(math.atan2(dy, dx)) % 360

                # Normalize distance (0-1)
                max_dist = 500
                distance = min(1.0, math.sqrt(dx**2 + dy**2) / max_dist)

                shot_types = {
                    6: ["pull shot", "hook shot", "slog sweep", "straight six"],
                    4: ["cover drive", "square cut", "on drive", "sweep"],
                    3: ["three", "overthrow"],
                    2: ["pushed for two", "running between wickets"],
                    1: ["nudge", "flick", "push"],
                }
                run_val = event["runs"]
                shot_options = shot_types.get(run_val, ["running"])
                import random
                shot_type = random.choice(shot_options)

                wagon_wheel.append({
                    "angle": round(angle, 2),
                    "distance": round(distance, 3),
                    "runs": run_val,
                    "shot_type": shot_type,
                })

        return wagon_wheel
