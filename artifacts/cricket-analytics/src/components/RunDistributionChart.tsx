import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from "recharts";
import type { AnalysisResult } from "@/types/analysis";

interface Props {
  result: AnalysisResult;
}

export default function RunDistributionChart({ result }: Props) {
  const data = [
    { name: "Sixes", value: result.sixes, runs: result.sixes * 6, color: "#FBBF24" },
    { name: "Fours", value: result.fours, runs: result.fours * 4, color: "#60A5FA" },
    { name: "Threes", value: result.threes, runs: result.threes * 3, color: "#34D399" },
    { name: "Twos", value: result.twos, runs: result.twos * 2, color: "#6EE7B7" },
    { name: "Singles", value: result.ones, runs: result.ones, color: "#A3A3A3" },
    { name: "Dots", value: result.total_balls - result.sixes - result.fours - result.threes - result.twos - result.ones - result.wickets, runs: 0, color: "#3f3f46" },
    { name: "Wickets", value: result.wickets, runs: 0, color: "#EF4444" },
  ].filter(d => d.value > 0);

  const CustomTooltip = ({ active, payload }: { active?: boolean; payload?: { payload: { name: string; value: number; runs: number } }[] }) => {
    if (active && payload && payload.length) {
      const d = payload[0].payload;
      return (
        <div className="bg-card border border-border rounded-lg px-3 py-2 text-sm shadow-lg">
          <div className="font-semibold text-foreground">{d.name}</div>
          <div className="text-muted-foreground">Count: {d.value}</div>
          {d.runs > 0 && <div className="text-muted-foreground">Runs: {d.runs}</div>}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="bg-card border border-card-border rounded-xl p-5" data-testid="chart-run-distribution">
      <div className="mb-4">
        <h3 className="text-sm font-semibold text-foreground">Run Distribution</h3>
        <p className="text-xs text-muted-foreground mt-0.5">Shots by outcome</p>
      </div>
      <ResponsiveContainer width="100%" height={220}>
        <BarChart data={data} margin={{ top: 4, right: 4, bottom: 4, left: -16 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="hsl(220 13% 20%)" vertical={false} />
          <XAxis
            dataKey="name"
            tick={{ fontSize: 11, fill: "hsl(215 13% 55%)" }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            tick={{ fontSize: 11, fill: "hsl(215 13% 55%)" }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip content={<CustomTooltip />} cursor={{ fill: "rgba(255,255,255,0.04)" }} />
          <Bar dataKey="value" radius={[4, 4, 0, 0]}>
            {data.map((entry) => (
              <Cell key={entry.name} fill={entry.color} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
