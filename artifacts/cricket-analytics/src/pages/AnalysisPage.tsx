import { useState, useRef, useCallback } from "react";
import { useAnalyzeMatch, useListAnalyses, useGetAnalysis, getGetAnalysisQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import InputPanel from "@/components/InputPanel";
import Dashboard from "@/components/Dashboard";
import HistoryPanel from "@/components/HistoryPanel";
import LoadingOverlay from "@/components/LoadingOverlay";
import type { AnalysisResult } from "@/types/analysis";

export default function AnalysisPage() {
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedAnalysisId, setSelectedAnalysisId] = useState<string | null>(null);
  const [historyOpen, setHistoryOpen] = useState(false);
  const queryClient = useQueryClient();

  const analyzeMatch = useAnalyzeMatch({
    mutation: {
      onSuccess: (data) => {
        setResult(data as unknown as AnalysisResult);
        setIsAnalyzing(false);
        setError(null);
        queryClient.invalidateQueries({ queryKey: ["listAnalyses"] });
      },
      onError: (err: unknown) => {
        const message = err instanceof Error ? err.message : "Analysis failed. Please try again.";
        setError(message);
        setIsAnalyzing(false);
      },
    },
  });

  const handleAnalyze = useCallback((input: { youtube_url?: string; video_file?: File }) => {
    setError(null);
    setResult(null);
    setIsAnalyzing(true);
    analyzeMatch.mutate({ data: input });
  }, [analyzeMatch]);

  const handleNewAnalysis = useCallback(() => {
    setResult(null);
    setError(null);
    setSelectedAnalysisId(null);
  }, []);

  const handleSelectHistory = useCallback((id: string) => {
    setSelectedAnalysisId(id);
    setHistoryOpen(false);
  }, []);

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-background/90 backdrop-blur border-b border-border px-4 lg:px-8 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center">
              <CricketIcon />
            </div>
            <div>
              <h1 className="text-lg font-bold text-foreground tracking-tight">Cricket Analytics</h1>
              <p className="text-xs text-muted-foreground">AI-powered match intelligence</p>
            </div>
          </div>
          <button
            data-testid="button-history"
            onClick={() => setHistoryOpen(!historyOpen)}
            className="flex items-center gap-2 px-3 py-1.5 rounded-md bg-secondary text-secondary-foreground text-sm font-medium hover:bg-secondary/80 transition-colors"
          >
            <ClockIcon />
            History
          </button>
        </div>
      </header>

      <div className="flex flex-1 max-w-7xl mx-auto w-full px-4 lg:px-8 gap-6 py-6">
        {/* History sidebar */}
        {historyOpen && (
          <aside className="w-80 shrink-0">
            <HistoryPanel
              onSelect={handleSelectHistory}
              selectedId={selectedAnalysisId}
              onClose={() => setHistoryOpen(false)}
            />
          </aside>
        )}

        {/* Main content */}
        <main className="flex-1 min-w-0">
          {/* Input panel */}
          <InputPanel
            onAnalyze={handleAnalyze}
            isAnalyzing={isAnalyzing}
            hasResult={!!result || !!selectedAnalysisId}
            onNewAnalysis={handleNewAnalysis}
          />

          {/* Error */}
          {error && (
            <div
              data-testid="error-message"
              className="mt-4 p-4 rounded-lg bg-destructive/10 border border-destructive/30 text-destructive text-sm"
            >
              {error}
            </div>
          )}

          {/* Dashboard */}
          {result && !selectedAnalysisId && (
            <Dashboard result={result} />
          )}

          {/* Load from history */}
          {selectedAnalysisId && (
            <HistoryResult analysisId={selectedAnalysisId} />
          )}

          {/* Empty state */}
          {!result && !selectedAnalysisId && !isAnalyzing && !error && (
            <EmptyState />
          )}
        </main>
      </div>

      {/* Loading overlay */}
      {isAnalyzing && <LoadingOverlay />}
    </div>
  );
}

function HistoryResult({ analysisId }: { analysisId: string }) {
  const { data, isLoading, error } = useGetAnalysis(analysisId, {
    query: { queryKey: getGetAnalysisQueryKey(analysisId) },
  });

  if (isLoading) {
    return (
      <div className="mt-8 flex justify-center">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full spinner" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="mt-8 p-4 rounded-lg bg-destructive/10 border border-destructive/30 text-destructive text-sm">
        Failed to load analysis
      </div>
    );
  }

  return <Dashboard result={data as unknown as AnalysisResult} />;
}

function EmptyState() {
  return (
    <div className="mt-16 flex flex-col items-center justify-center text-center">
      <div className="w-20 h-20 rounded-full bg-card border border-card-border flex items-center justify-center mb-6">
        <svg className="w-10 h-10 text-muted-foreground" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <circle cx="12" cy="12" r="9" strokeWidth="1.5" />
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M9 3.5c0 5 6 5 6 0M9 20.5c0-5 6-5 6 0M3.5 9c5 0 5 6 0 6M20.5 9c-5 0-5 6 0 6" />
        </svg>
      </div>
      <h2 className="text-xl font-semibold text-foreground mb-2">No Analysis Yet</h2>
      <p className="text-muted-foreground text-sm max-w-md">
        Upload a cricket match video or paste a YouTube URL above to get started.
        The AI pipeline will analyze ball tracking, detect events, and generate full match analytics.
      </p>
      <div className="mt-8 grid grid-cols-3 gap-4 max-w-lg">
        {[
          { label: "Ball Detection", desc: "YOLOv8 AI tracking" },
          { label: "Event Analysis", desc: "Fours, sixes, wickets" },
          { label: "3D Visualization", desc: "Stadium & trajectory" },
        ].map((item) => (
          <div key={item.label} className="p-4 rounded-lg bg-card border border-card-border text-left">
            <div className="w-2 h-2 rounded-full bg-primary mb-3" />
            <div className="text-sm font-medium text-foreground">{item.label}</div>
            <div className="text-xs text-muted-foreground mt-1">{item.desc}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

function CricketIcon() {
  return (
    <svg className="w-4 h-4 text-primary-foreground" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <circle cx="12" cy="12" r="9" strokeWidth="2" />
      <path strokeLinecap="round" strokeWidth="2" d="M9 3.5c0 5 6 5 6 0" />
    </svg>
  );
}

function ClockIcon() {
  return (
    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <circle cx="12" cy="12" r="9" strokeWidth="1.5" />
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M12 7v5l3 3" />
    </svg>
  );
}
