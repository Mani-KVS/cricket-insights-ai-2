import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from "recharts";
import type { AnalysisResult } from "@/types/analysis";

interface Props {
  result: AnalysisResult;
}

export default function OverProgressionChart({ result }: Props) {
  let cumRuns = 0;
  const data = result.over_data.map((over) => {
    cumRuns += over.runs;
    return {
      over: `Over ${over.over}`,
      runs: over.runs,
      cumulative: cumRuns,
      wickets: over.wickets,
    };
  });

  const avgRPO = data.length > 0 ? cumRuns / data.length : 0;

  const CustomTooltip = ({ active, payload, label }: { active?: boolean; payload?: { value: number; name: string }[]; label?: string }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-card border border-border rounded-lg px-3 py-2 text-sm shadow-lg">
          <div className="font-semibold text-foreground mb-1">{label}</div>
          {payload.map((p) => (
            <div key={p.name} className="text-muted-foreground">
              {p.name === "runs" ? "Over runs" : "Cumulative"}: {p.value}
            </div>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="bg-card border border-card-border rounded-xl p-5" data-testid="chart-over-progression">
      <div className="mb-4 flex items-start justify-between">
        <div>
          <h3 className="text-sm font-semibold text-foreground">Over Progression</h3>
          <p className="text-xs text-muted-foreground mt-0.5">Runs per over</p>
        </div>
        <div className="text-right">
          <div className="text-xs text-muted-foreground">Avg RPO</div>
          <div className="text-sm font-bold text-primary">{avgRPO.toFixed(2)}</div>
        </div>
      </div>
      <ResponsiveContainer width="100%" height={220}>
        <LineChart data={data} margin={{ top: 4, right: 4, bottom: 4, left: -16 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="hsl(220 13% 20%)" vertical={false} />
          <XAxis
            dataKey="over"
            tick={{ fontSize: 10, fill: "hsl(215 13% 55%)" }}
            axisLine={false}
            tickLine={false}
            interval="preserveStartEnd"
          />
          <YAxis
            tick={{ fontSize: 11, fill: "hsl(215 13% 55%)" }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip content={<CustomTooltip />} />
          <ReferenceLine y={avgRPO} stroke="hsl(215 13% 40%)" strokeDasharray="4 4" />
          <Line
            type="monotone"
            dataKey="runs"
            stroke="#60A5FA"
            strokeWidth={2}
            dot={false}
            activeDot={{ r: 4, fill: "#60A5FA" }}
          />
          <Line
            type="monotone"
            dataKey="cumulative"
            stroke="#34D399"
            strokeWidth={2}
            dot={false}
            activeDot={{ r: 4, fill: "#34D399" }}
            strokeDasharray="6 2"
          />
        </LineChart>
      </ResponsiveContainer>
      <div className="flex gap-4 mt-2 justify-end">
        <div className="flex items-center gap-1.5">
          <div className="w-4 h-0.5 bg-blue-400" />
          <span className="text-xs text-muted-foreground">Per over</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-4 h-0.5 bg-primary border-dashed" style={{ borderTop: "2px dashed" }} />
          <span className="text-xs text-muted-foreground">Cumulative</span>
        </div>
      </div>
    </div>
  );
}
