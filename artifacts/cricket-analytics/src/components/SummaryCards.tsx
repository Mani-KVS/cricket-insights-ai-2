import type { AnalysisResult } from "@/types/analysis";

interface SummaryCardsProps {
  result: AnalysisResult;
}

interface StatCardProps {
  label: string;
  value: string | number;
  sub?: string;
  accentColor?: string;
  testId?: string;
}

function StatCard({ label, value, sub, accentColor = "text-foreground", testId }: StatCardProps) {
  return (
    <div data-testid={testId} className="stat-card">
      <div className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-2">{label}</div>
      <div className={`text-3xl font-bold tabular-nums ${accentColor}`}>{value}</div>
      {sub && <div className="text-xs text-muted-foreground mt-1">{sub}</div>}
    </div>
  );
}

export default function SummaryCards({ result }: SummaryCardsProps) {
  const sr = result.strike_rate ?? (result.total_balls > 0 ? Math.round((result.runs / result.total_balls) * 100 * 10) / 10 : 0);

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
      <StatCard
        label="Total Runs"
        value={result.runs}
        sub={`${result.total_balls} balls`}
        accentColor="text-primary"
        testId="stat-runs"
      />
      <StatCard
        label="Strike Rate"
        value={sr.toFixed(1)}
        sub="runs per 100 balls"
        testId="stat-strike-rate"
      />
      <StatCard
        label="Sixes"
        value={result.sixes}
        sub={`${(result.sixes * 6)} runs`}
        accentColor="text-amber-400"
        testId="stat-sixes"
      />
      <StatCard
        label="Fours"
        value={result.fours}
        sub={`${result.fours * 4} runs`}
        accentColor="text-blue-400"
        testId="stat-fours"
      />
      <StatCard
        label="Wickets"
        value={result.wickets}
        accentColor="text-destructive"
        testId="stat-wickets"
      />
      <StatCard
        label="Singles"
        value={result.ones}
        testId="stat-ones"
      />
      <StatCard
        label="Doubles"
        value={result.twos}
        testId="stat-twos"
      />
      <StatCard
        label="Triples"
        value={result.threes}
        testId="stat-threes"
      />
      <StatCard
        label="Extras"
        value={result.extras ?? 0}
        testId="stat-extras"
      />
      <StatCard
        label="Total Balls"
        value={result.total_balls}
        sub={`${Math.ceil(result.total_balls / 6)} overs`}
        testId="stat-total-balls"
      />
    </div>
  );
}
