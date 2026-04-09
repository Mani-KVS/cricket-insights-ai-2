import { useListAnalyses } from "@workspace/api-client-react";

interface Props {
  onSelect: (id: string) => void;
  selectedId: string | null;
  onClose: () => void;
}

export default function HistoryPanel({ onSelect, selectedId, onClose }: Props) {
  const { data, isLoading, error } = useListAnalyses();

  const analyses = data?.analyses ?? [];

  return (
    <div className="bg-card border border-card-border rounded-xl overflow-hidden" data-testid="history-panel">
      <div className="px-4 py-3 border-b border-border flex items-center justify-between">
        <h3 className="text-sm font-semibold text-foreground">Analysis History</h3>
        <button
          data-testid="button-close-history"
          onClick={onClose}
          className="text-muted-foreground hover:text-foreground transition-colors"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      <div className="overflow-y-auto max-h-[calc(100vh-200px)]">
        {isLoading ? (
          <div className="flex justify-center py-8">
            <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full spinner" />
          </div>
        ) : error ? (
          <div className="px-4 py-6 text-center text-sm text-muted-foreground">
            Failed to load history
          </div>
        ) : analyses.length === 0 ? (
          <div className="px-4 py-8 text-center">
            <p className="text-sm text-muted-foreground">No past analyses yet</p>
            <p className="text-xs text-muted-foreground/60 mt-1">Completed analyses will appear here</p>
          </div>
        ) : (
          <div className="p-2 space-y-1">
            {analyses.map((analysis) => (
              <button
                key={analysis.id}
                data-testid={`history-item-${analysis.id}`}
                onClick={() => onSelect(analysis.id)}
                className={`w-full text-left px-3 py-3 rounded-lg transition-all duration-150 ${
                  selectedId === analysis.id
                    ? "bg-primary/10 border border-primary/30"
                    : "hover:bg-muted/50 border border-transparent"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-medium text-foreground truncate">
                      {analysis.source.length > 40
                        ? analysis.source.slice(0, 40) + "..."
                        : analysis.source}
                    </div>
                    <div className="text-xs text-muted-foreground mt-0.5">
                      {formatDate(analysis.created_at)}
                    </div>
                  </div>
                  <div className="shrink-0 text-right">
                    <div className="text-xs font-bold text-primary">{analysis.runs}r</div>
                    <div className="text-xs text-muted-foreground">{analysis.total_balls}b</div>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 mt-1.5">
                  <span className={`text-xs px-1.5 py-0.5 rounded ${
                    analysis.status === "completed"
                      ? "bg-primary/15 text-primary"
                      : analysis.status === "failed"
                      ? "bg-destructive/15 text-destructive"
                      : "bg-amber-500/15 text-amber-400"
                  }`}>
                    {analysis.status}
                  </span>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function formatDate(isoStr: string): string {
  const d = new Date(isoStr);
  const now = new Date();
  const diff = now.getTime() - d.getTime();
  const mins = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);

  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  if (hours < 24) return `${hours}h ago`;
  return `${days}d ago`;
}
