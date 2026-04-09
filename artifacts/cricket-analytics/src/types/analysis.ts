export interface TrajectoryPoint {
  frame: number;
  x: number;
  y: number;
  z?: number;
  confidence: number;
}

export interface WagonWheelPoint {
  angle: number;
  distance: number;
  runs: number;
  shot_type: string;
}

export interface ModelMetrics {
  accuracy: number;
  precision: number;
  recall: number;
  fps: number;
  error_rate: number;
}

export interface OverData {
  over: number;
  runs: number;
  wickets: number;
  balls: number;
}

export interface AnalysisResult {
  id: string;
  created_at: string;
  source: string;
  status: "processing" | "completed" | "failed";
  total_balls: number;
  runs: number;
  fours: number;
  sixes: number;
  ones: number;
  twos: number;
  threes: number;
  wickets: number;
  extras?: number;
  strike_rate?: number;
  over_data: OverData[];
  trajectory: TrajectoryPoint[];
  wagon_wheel: WagonWheelPoint[];
  model_comparison: {
    yolov8: ModelMetrics;
    hybrid: ModelMetrics;
  };
  video_url?: string;
  processing_time_seconds?: number;
}
