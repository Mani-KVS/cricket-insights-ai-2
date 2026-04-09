import { Suspense, lazy } from "react";
import type { AnalysisResult } from "@/types/analysis";
import SummaryCards from "./SummaryCards";
import RunDistributionChart from "./RunDistributionChart";
import OverProgressionChart from "./OverProgressionChart";
import WagonWheel from "./WagonWheel";
import BallTrajectory from "./BallTrajectory";
import ModelComparison from "./ModelComparison";

const StadiumVisualization = lazy(() => import("./StadiumVisualization"));

interface DashboardProps {
  result: AnalysisResult;
}

export default function Dashboard({ result }: DashboardProps) {
  return (
    <div data-testid="dashboard" className="space-y-6 mt-6">
      {/* Analysis metadata */}
      <div className="flex items-center justify-between px-1">
        <div>
          <h2 className="text-sm font-semibold text-foreground">Analysis Complete</h2>
          <p className="text-xs text-muted-foreground mt-0.5 truncate max-w-md">{result.source}</p>
        </div>
        <div className="flex items-center gap-3 text-xs text-muted-foreground">
          {result.processing_time_seconds && (
            <span>Processed in {result.processing_time_seconds.toFixed(1)}s</span>
          )}
          <span className="px-2 py-0.5 rounded-full bg-primary/15 text-primary font-medium">
            {result.status}
          </span>
        </div>
      </div>

      {/* Summary Cards */}
      <SummaryCards result={result} />

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <RunDistributionChart result={result} />
        <OverProgressionChart result={result} />
      </div>

      {/* Wagon Wheel + Trajectory */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <WagonWheel data={result.wagon_wheel} />
        <BallTrajectory data={result.trajectory} />
      </div>

      {/* 3D Stadium */}
      <div className="bg-card border border-card-border rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-border flex items-center justify-between">
          <div>
            <h3 className="text-sm font-semibold text-foreground">3D Stadium Visualization</h3>
            <p className="text-xs text-muted-foreground mt-0.5">Ball trajectory in 3D cricket ground</p>
          </div>
          <span className="text-xs text-muted-foreground">Drag to rotate</span>
        </div>
        <div className="h-96">
          <Suspense fallback={
            <div className="h-full flex items-center justify-center">
              <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full spinner" />
            </div>
          }>
            <StadiumVisualization trajectory={result.trajectory} />
          </Suspense>
        </div>
      </div>

      {/* Model Comparison */}
      <ModelComparison comparison={result.model_comparison} />
    </div>
  );
}
