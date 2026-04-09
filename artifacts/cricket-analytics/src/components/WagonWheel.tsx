import { useRef, useEffect, useState } from "react";
import type { WagonWheelPoint } from "@/types/analysis";

interface Props {
  data: WagonWheelPoint[];
}

const COLORS: Record<number, string> = {
  6: "#FBBF24",
  4: "#60A5FA",
  3: "#34D399",
  2: "#6EE7B7",
  1: "#9CA3AF",
};

export default function WagonWheel({ data }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [hoveredShot, setHoveredShot] = useState<WagonWheelPoint | null>(null);
  const shotsRef = useRef<{ shot: WagonWheelPoint; x: number; y: number }[]>([]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const W = canvas.width;
    const H = canvas.height;
    const cx = W / 2;
    const cy = H / 2;
    const R = Math.min(cx, cy) - 20;

    ctx.clearRect(0, 0, W, H);

    // Background
    ctx.fillStyle = "hsl(220 14% 11%)";
    ctx.fillRect(0, 0, W, H);

    // Ground oval
    ctx.beginPath();
    ctx.ellipse(cx, cy, R, R * 0.85, 0, 0, Math.PI * 2);
    ctx.fillStyle = "hsl(140 40% 12%)";
    ctx.fill();
    ctx.strokeStyle = "hsl(140 30% 20%)";
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Inner circle (30-yard)
    ctx.beginPath();
    ctx.ellipse(cx, cy, R * 0.55, R * 0.47, 0, 0, Math.PI * 2);
    ctx.strokeStyle = "hsl(140 25% 22%)";
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 4]);
    ctx.stroke();
    ctx.setLineDash([]);

    // Pitch rectangle
    ctx.fillStyle = "hsl(40 25% 22%)";
    ctx.fillRect(cx - 12, cy - R * 0.38, 24, R * 0.76);
    ctx.strokeStyle = "hsl(40 20% 30%)";
    ctx.lineWidth = 0.5;
    ctx.strokeRect(cx - 12, cy - R * 0.38, 24, R * 0.76);

    // Stumps
    for (const stumpCy of [cy - R * 0.35, cy + R * 0.35]) {
      ctx.fillStyle = "#FBBF24";
      for (let i = -1; i <= 1; i++) {
        ctx.fillRect(cx + i * 4 - 1, stumpCy - 6, 2, 12);
      }
    }

    // Compass labels
    const labels = [
      { text: "N", angle: -Math.PI / 2, off: 12 },
      { text: "S", angle: Math.PI / 2, off: 12 },
      { text: "E", angle: 0, off: 14 },
      { text: "W", angle: Math.PI, off: 14 },
    ];
    ctx.font = "10px Inter, sans-serif";
    ctx.fillStyle = "hsl(215 13% 40%)";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    for (const { text, angle, off } of labels) {
      const lx = cx + Math.cos(angle) * (R + off);
      const ly = cy + Math.sin(angle) * (R * 0.85 + off);
      ctx.fillText(text, lx, ly);
    }

    // Draw shots
    shotsRef.current = [];
    for (const shot of data) {
      const angleRad = (shot.angle - 90) * (Math.PI / 180);
      const dist = shot.distance * R * 0.88;
      const ex = cx + Math.cos(angleRad) * dist;
      const ey = cy + Math.sin(angleRad) * dist * 0.85;

      const color = COLORS[shot.runs] || "#9CA3AF";

      // Line from center
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(ex, ey);
      ctx.strokeStyle = color + "90";
      ctx.lineWidth = shot.runs >= 4 ? 2 : 1;
      ctx.stroke();

      // Dot at end
      ctx.beginPath();
      ctx.arc(ex, ey, shot.runs >= 4 ? 5 : 3.5, 0, Math.PI * 2);
      ctx.fillStyle = color;
      ctx.fill();

      shotsRef.current.push({ shot, x: ex, y: ey });
    }
  }, [data]);

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const mx = (e.clientX - rect.left) * (canvas.width / rect.width);
    const my = (e.clientY - rect.top) * (canvas.height / rect.height);

    let found: WagonWheelPoint | null = null;
    for (const { shot, x, y } of shotsRef.current) {
      const d = Math.sqrt((mx - x) ** 2 + (my - y) ** 2);
      if (d < 10) {
        found = shot;
        break;
      }
    }
    setHoveredShot(found);
  };

  const totals = data.reduce((acc, s) => {
    acc[s.runs] = (acc[s.runs] || 0) + 1;
    return acc;
  }, {} as Record<number, number>);

  return (
    <div className="bg-card border border-card-border rounded-xl p-5" data-testid="wagon-wheel">
      <div className="mb-4">
        <h3 className="text-sm font-semibold text-foreground">Wagon Wheel</h3>
        <p className="text-xs text-muted-foreground mt-0.5">{data.length} scoring shots plotted</p>
      </div>

      <div className="relative">
        <canvas
          ref={canvasRef}
          width={320}
          height={320}
          onMouseMove={handleMouseMove}
          onMouseLeave={() => setHoveredShot(null)}
          className="w-full max-w-xs mx-auto block cursor-crosshair"
        />
        {hoveredShot && (
          <div className="absolute top-2 left-2 bg-background/90 border border-border rounded-lg px-3 py-2 text-xs pointer-events-none">
            <div className="font-semibold" style={{ color: COLORS[hoveredShot.runs] }}>
              {hoveredShot.runs} run{hoveredShot.runs !== 1 ? "s" : ""}
            </div>
            <div className="text-muted-foreground">{hoveredShot.shot_type}</div>
          </div>
        )}
      </div>

      {/* Legend */}
      <div className="flex flex-wrap gap-3 mt-3 justify-center">
        {([6, 4, 3, 2, 1] as number[]).map((r) => (
          totals[r] ? (
            <div key={r} className="flex items-center gap-1.5">
              <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: COLORS[r] }} />
              <span className="text-xs text-muted-foreground">{totals[r]} x {r}s</span>
            </div>
          ) : null
        ))}
      </div>
    </div>
  );
}
