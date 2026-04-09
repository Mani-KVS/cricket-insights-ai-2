import type { ModelMetrics } from "@/types/analysis";

interface Props {
  comparison: {
    yolov8: ModelMetrics;
    hybrid: ModelMetrics;
  };
}

function MetricBar({ label, value, max = 1, color = "bg-primary" }: { label: string; value: number; max?: number; color?: string }) {
  const pct = Math.min(100, (value / max) * 100);
  const displayVal = max === 1 ? `${(value * 100).toFixed(1)}%` : `${value.toFixed(1)}`;

  return (
    <div>
      <div className="flex justify-between items-center mb-1">
        <span className="text-xs text-muted-foreground">{label}</span>
        <span className="text-xs font-semibold tabular-nums text-foreground">{displayVal}</span>
      </div>
      <div className="h-1.5 bg-muted rounded-full overflow-hidden">
        <div
          className={`h-full ${color} rounded-full transition-all duration-700`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

function ModelCard({ name, metrics, accentColor, badge }: { name: string; metrics: ModelMetrics; accentColor: string; badge?: string }) {
  return (
    <div className="bg-card border border-card-border rounded-xl p-5">
      <div className="flex items-center justify-between mb-4">
        <div>
          <div className="flex items-center gap-2">
            <div className={`w-2 h-2 rounded-full ${accentColor}`} />
            <h4 className="text-sm font-bold text-foreground">{name}</h4>
          </div>
          {badge && (
            <span className="text-xs text-muted-foreground ml-4">{badge}</span>
          )}
        </div>
        <div className="text-right">
          <div className="text-xl font-bold tabular-nums text-foreground">{(metrics.accuracy * 100).toFixed(1)}%</div>
          <div className="text-xs text-muted-foreground">Accuracy</div>
        </div>
      </div>

      <div className="space-y-3">
        <MetricBar label="Accuracy" value={metrics.accuracy} color={accentColor.replace("bg-", "bg-")} />
        <MetricBar label="Precision" value={metrics.precision} color={accentColor.replace("bg-", "bg-")} />
        <MetricBar label="Recall" value={metrics.recall} color={accentColor.replace("bg-", "bg-")} />
        <MetricBar label="FPS" value={metrics.fps} max={60} color={accentColor.replace("bg-", "bg-")} />
        <MetricBar label="Error Rate" value={metrics.error_rate} color="bg-destructive" />
      </div>

      <div className="mt-4 pt-4 border-t border-border grid grid-cols-3 gap-3">
        <div>
          <div className="text-xs text-muted-foreground">FPS</div>
          <div className="text-sm font-bold tabular-nums text-foreground">{metrics.fps.toFixed(1)}</div>
        </div>
        <div>
          <div className="text-xs text-muted-foreground">Precision</div>
          <div className="text-sm font-bold tabular-nums text-foreground">{(metrics.precision * 100).toFixed(1)}%</div>
        </div>
        <div>
          <div className="text-xs text-muted-foreground">Recall</div>
          <div className="text-sm font-bold tabular-nums text-foreground">{(metrics.recall * 100).toFixed(1)}%</div>
        </div>
      </div>
    </div>
  );
}

export default function ModelComparison({ comparison }: Props) {
  const yoloWins = comparison.yolov8.fps > comparison.hybrid.fps;
  const hybridWins = comparison.hybrid.accuracy > comparison.yolov8.accuracy;

  return (
    <div data-testid="model-comparison">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h3 className="text-sm font-semibold text-foreground">Model Comparison</h3>
          <p className="text-xs text-muted-foreground mt-0.5">YOLOv8 vs Hybrid (YOLOv8 + DeepSORT)</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <ModelCard
          name="YOLOv8"
          metrics={comparison.yolov8}
          accentColor="bg-blue-400"
          badge={yoloWins ? "Faster FPS" : ""}
        />
        <ModelCard
          name="Hybrid Model"
          metrics={comparison.hybrid}
          accentColor="bg-primary"
          badge={hybridWins ? "Higher Accuracy" : ""}
        />
      </div>

      {/* Comparison summary */}
      <div className="mt-4 p-4 bg-card border border-card-border rounded-xl">
        <h4 className="text-xs font-semibold text-foreground mb-3 uppercase tracking-wider">Performance Delta</h4>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            {
              label: "Accuracy",
              delta: ((comparison.hybrid.accuracy - comparison.yolov8.accuracy) * 100).toFixed(2),
              winner: comparison.hybrid.accuracy > comparison.yolov8.accuracy ? "Hybrid" : "YOLOv8",
            },
            {
              label: "Precision",
              delta: ((comparison.hybrid.precision - comparison.yolov8.precision) * 100).toFixed(2),
              winner: comparison.hybrid.precision > comparison.yolov8.precision ? "Hybrid" : "YOLOv8",
            },
            {
              label: "Recall",
              delta: ((comparison.hybrid.recall - comparison.yolov8.recall) * 100).toFixed(2),
              winner: comparison.hybrid.recall > comparison.yolov8.recall ? "Hybrid" : "YOLOv8",
            },
            {
              label: "FPS",
              delta: (comparison.hybrid.fps - comparison.yolov8.fps).toFixed(1),
              winner: comparison.hybrid.fps > comparison.yolov8.fps ? "Hybrid" : "YOLOv8",
            },
          ].map(({ label, delta, winner }) => {
            const isPositive = parseFloat(delta) > 0;
            return (
              <div key={label}>
                <div className="text-xs text-muted-foreground">{label}</div>
                <div className={`text-sm font-bold tabular-nums mt-0.5 ${isPositive ? "text-primary" : "text-destructive"}`}>
                  {isPositive ? "+" : ""}{delta}{label === "FPS" ? " fps" : "%"}
                </div>
                <div className="text-xs text-muted-foreground mt-0.5">{winner} wins</div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
