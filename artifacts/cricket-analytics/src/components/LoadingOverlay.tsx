export default function LoadingOverlay() {
  return (
    <div data-testid="loading-overlay" className="loading-overlay">
      <div className="flex flex-col items-center gap-6">
        {/* Cricket ball animation */}
        <div className="relative">
          <div className="w-20 h-20 rounded-full border-4 border-primary/20 border-t-primary spinner" />
          <div className="absolute inset-0 flex items-center justify-center">
            <svg className="w-8 h-8 text-primary ball-pulse" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <circle cx="12" cy="12" r="9" strokeWidth="1.5" />
              <path strokeLinecap="round" strokeWidth="1.5" d="M9 3.5c0 5 6 5 6 0M9 20.5c0-5 6-5 6 0M3.5 9c5 0 5 6 0 6M20.5 9c-5 0-5 6 0 6" />
            </svg>
          </div>
        </div>

        <div className="text-center">
          <h3 className="text-xl font-bold text-foreground">Analyzing Match</h3>
          <p className="text-muted-foreground text-sm mt-1">Running AI pipeline — ball detection, tracking, and event analysis</p>
        </div>

        {/* Pipeline steps */}
        <div className="flex flex-col gap-2 text-sm">
          {[
            "Extracting video frames...",
            "Running YOLOv8 ball detection...",
            "Tracking with Hybrid model (DeepSORT)...",
            "Detecting cricket events...",
            "Predicting trajectory (Kalman Filter)...",
            "Generating match analytics...",
          ].map((step, i) => (
            <div key={step} className="flex items-center gap-2 text-muted-foreground">
              <div
                className="w-1.5 h-1.5 rounded-full bg-primary/60"
                style={{ animationDelay: `${i * 0.3}s` }}
              />
              {step}
            </div>
          ))}
        </div>

        <p className="text-xs text-muted-foreground/60 mt-2">This may take 30–120 seconds depending on video length</p>
      </div>
    </div>
  );
}
