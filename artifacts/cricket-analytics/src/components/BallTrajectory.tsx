import { useRef, useEffect } from "react";
import type { TrajectoryPoint } from "@/types/analysis";

interface Props {
  data: TrajectoryPoint[];
}

export default function BallTrajectory({ data }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || data.length === 0) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const W = canvas.width;
    const H = canvas.height;

    ctx.clearRect(0, 0, W, H);

    // Background
    ctx.fillStyle = "hsl(220 14% 11%)";
    ctx.fillRect(0, 0, W, H);

    // Pitch side view background
    const pitchGrad = ctx.createLinearGradient(0, 0, 0, H);
    pitchGrad.addColorStop(0, "hsl(220 15% 14%)");
    pitchGrad.addColorStop(1, "hsl(220 14% 11%)");
    ctx.fillStyle = pitchGrad;
    ctx.fillRect(0, 0, W, H);

    // Ground line
    ctx.strokeStyle = "hsl(140 30% 18%)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, H * 0.78);
    ctx.lineTo(W, H * 0.78);
    ctx.stroke();

    // Pitch surface
    ctx.fillStyle = "hsl(40 25% 20%)";
    ctx.fillRect(40, H * 0.78, W - 80, 6);

    // Crease lines
    ctx.strokeStyle = "hsl(0 0% 80%)";
    ctx.lineWidth = 1.5;
    // Batting crease
    ctx.beginPath();
    ctx.moveTo(W - 80, H * 0.6);
    ctx.lineTo(W - 80, H * 0.78);
    ctx.stroke();
    // Bowling crease
    ctx.beginPath();
    ctx.moveTo(60, H * 0.72);
    ctx.lineTo(60, H * 0.78);
    ctx.stroke();

    // Stumps - batting end
    ctx.fillStyle = "#FBBF24";
    for (let i = -1; i <= 1; i++) {
      ctx.fillRect(W - 80 + i * 5 - 1, H * 0.58, 2, H * 0.2);
    }

    // Stumps - bowling end
    for (let i = -1; i <= 1; i++) {
      ctx.fillRect(60 + i * 4 - 1, H * 0.68, 1.5, H * 0.1);
    }

    if (data.length < 2) return;

    // Normalize coordinates to canvas
    const xVals = data.map((d) => d.x);
    const yVals = data.map((d) => d.y);
    const minX = Math.min(...xVals), maxX = Math.max(...xVals);
    const minY = Math.min(...yVals), maxY = Math.max(...yVals);
    const rangeX = maxX - minX || 1;
    const rangeY = maxY - minY || 1;

    const toCanvas = (p: TrajectoryPoint) => {
      const nx = 60 + ((p.x - minX) / rangeX) * (W - 140);
      const ny = H * 0.15 + ((p.y - minY) / rangeY) * (H * 0.55);
      return { x: nx, y: ny };
    };

    // Draw trajectory path
    const gradient = ctx.createLinearGradient(60, 0, W - 80, 0);
    gradient.addColorStop(0, "#60A5FA");
    gradient.addColorStop(0.5, "#34D399");
    gradient.addColorStop(1, "#FBBF24");

    ctx.beginPath();
    const first = toCanvas(data[0]);
    ctx.moveTo(first.x, first.y);
    for (let i = 1; i < data.length; i++) {
      const p = toCanvas(data[i]);
      ctx.lineTo(p.x, p.y);
    }
    ctx.strokeStyle = gradient;
    ctx.lineWidth = 2.5;
    ctx.lineJoin = "round";
    ctx.stroke();

    // Confidence-based dot trail
    for (let i = 0; i < data.length; i++) {
      const p = toCanvas(data[i]);
      const conf = data[i].confidence ?? 0.9;
      const alpha = 0.3 + conf * 0.5;
      const r = 3 + conf * 2;

      ctx.beginPath();
      ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(52, 211, 153, ${alpha})`;
      ctx.fill();

      // Bounding box for high-confidence detections
      if (conf > 0.85 && i % 3 === 0) {
        const boxSize = 16;
        ctx.strokeStyle = `rgba(52, 211, 153, ${alpha * 0.6})`;
        ctx.lineWidth = 1;
        ctx.strokeRect(p.x - boxSize / 2, p.y - boxSize / 2, boxSize, boxSize);
      }
    }

    // Labels
    ctx.font = "10px Inter, sans-serif";
    ctx.fillStyle = "hsl(215 13% 45%)";
    ctx.textAlign = "center";
    ctx.fillText("BOWLER", 60, H * 0.88);
    ctx.fillText("BATSMAN", W - 80, H * 0.88);

    // Ball count
    ctx.textAlign = "right";
    ctx.fillStyle = "hsl(215 13% 40%)";
    ctx.fillText(`${data.length} detection points`, W - 10, H - 8);
  }, [data]);

  return (
    <div className="bg-card border border-card-border rounded-xl p-5" data-testid="ball-trajectory">
      <div className="mb-4">
        <h3 className="text-sm font-semibold text-foreground">Ball Trajectory</h3>
        <p className="text-xs text-muted-foreground mt-0.5">Side view with bounding box overlays</p>
      </div>
      <canvas
        ref={canvasRef}
        width={600}
        height={240}
        className="w-full rounded-lg"
      />
      <div className="flex gap-4 mt-3">
        {[
          { color: "#60A5FA", label: "Release" },
          { color: "#34D399", label: "Mid-flight" },
          { color: "#FBBF24", label: "Impact zone" },
        ].map(({ color, label }) => (
          <div key={label} className="flex items-center gap-1.5">
            <div className="w-3 h-0.5" style={{ backgroundColor: color }} />
            <span className="text-xs text-muted-foreground">{label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
