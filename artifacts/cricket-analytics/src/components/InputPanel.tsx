import { useState, useRef } from "react";

interface InputPanelProps {
  onAnalyze: (formData: FormData) => void;
  isAnalyzing: boolean;
  hasResult: boolean;
  onNewAnalysis: () => void;
}

export default function InputPanel({ onAnalyze, isAnalyzing, hasResult, onNewAnalysis }: InputPanelProps) {
  const [youtubeUrl, setYoutubeUrl] = useState("");
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [inputError, setInputError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"file" | "url">("url");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setVideoFile(file);
      setYoutubeUrl("");
      setInputError(null);
    }
  };

  const handleAnalyze = () => {
    setInputError(null);

    if (activeTab === "url") {
      if (!youtubeUrl.trim()) {
        setInputError("Please enter a YouTube URL");
        return;
      }
      if (!youtubeUrl.includes("youtube.com") && !youtubeUrl.includes("youtu.be")) {
        setInputError("Please enter a valid YouTube URL");
        return;
      }
      const fd = new FormData();
      fd.append("youtube_url", youtubeUrl.trim());
      onAnalyze(fd);
    } else {
      if (!videoFile) {
        setInputError("Please select a video file (.mp4 or .avi)");
        return;
      }
      const fd = new FormData();
      fd.append("video_file", videoFile);
      onAnalyze(fd);
    }
  };

  return (
    <div className="bg-card border border-card-border rounded-xl p-6 mb-6">
      <div className="flex items-center justify-between mb-5">
        <div>
          <h2 className="text-base font-semibold text-foreground">Match Analysis</h2>
          <p className="text-xs text-muted-foreground mt-0.5">Provide a cricket match video to begin AI analysis</p>
        </div>
        {hasResult && (
          <button
            data-testid="button-new-analysis"
            onClick={onNewAnalysis}
            className="px-3 py-1.5 text-xs font-medium rounded-md bg-secondary text-secondary-foreground hover:bg-secondary/70 transition-colors"
          >
            New Analysis
          </button>
        )}
      </div>

      {/* Tab selector */}
      <div className="flex gap-1 mb-4 bg-muted rounded-md p-1 w-fit">
        <button
          data-testid="tab-url"
          onClick={() => { setActiveTab("url"); setVideoFile(null); setInputError(null); }}
          className={`px-4 py-1.5 rounded text-sm font-medium transition-all duration-150 ${
            activeTab === "url"
              ? "bg-card text-foreground shadow-sm"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          YouTube URL
        </button>
        <button
          data-testid="tab-file"
          onClick={() => { setActiveTab("file"); setYoutubeUrl(""); setInputError(null); }}
          className={`px-4 py-1.5 rounded text-sm font-medium transition-all duration-150 ${
            activeTab === "file"
              ? "bg-card text-foreground shadow-sm"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          Upload Video
        </button>
      </div>

      <div className="flex gap-3 items-end">
        {activeTab === "url" ? (
          <div className="flex-1">
            <label className="block text-xs font-medium text-muted-foreground mb-1.5">YouTube URL</label>
            <input
              data-testid="input-youtube-url"
              type="url"
              value={youtubeUrl}
              onChange={(e) => { setYoutubeUrl(e.target.value); setInputError(null); }}
              onKeyDown={(e) => e.key === "Enter" && handleAnalyze()}
              placeholder="https://www.youtube.com/watch?v=..."
              disabled={isAnalyzing}
              className="w-full bg-input border border-input rounded-lg px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary/60 transition-all disabled:opacity-50"
            />
          </div>
        ) : (
          <div className="flex-1">
            <label className="block text-xs font-medium text-muted-foreground mb-1.5">Video File (.mp4, .avi)</label>
            <div
              data-testid="dropzone-video"
              onClick={() => !isAnalyzing && fileInputRef.current?.click()}
              className={`w-full border-2 border-dashed rounded-lg px-4 py-4 cursor-pointer transition-all ${
                videoFile
                  ? "border-primary/60 bg-primary/5"
                  : "border-border hover:border-primary/40 hover:bg-card/50"
              } ${isAnalyzing ? "opacity-50 cursor-not-allowed" : ""}`}
            >
              <div className="flex items-center gap-3">
                <svg className="w-5 h-5 text-muted-foreground shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M15 10l4.553-2.069A1 1 0 0121 8.87v6.26a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                </svg>
                <div>
                  {videoFile ? (
                    <div>
                      <div className="text-sm font-medium text-primary">{videoFile.name}</div>
                      <div className="text-xs text-muted-foreground">{(videoFile.size / 1024 / 1024).toFixed(1)} MB</div>
                    </div>
                  ) : (
                    <div>
                      <div className="text-sm text-foreground">Click to upload or drag & drop</div>
                      <div className="text-xs text-muted-foreground">MP4 or AVI, up to 500MB</div>
                    </div>
                  )}
                </div>
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept=".mp4,.avi,video/mp4,video/avi,video/x-msvideo"
                onChange={handleFileChange}
                className="hidden"
                data-testid="input-file"
              />
            </div>
          </div>
        )}

        <button
          data-testid="button-analyze"
          onClick={handleAnalyze}
          disabled={isAnalyzing}
          className="shrink-0 px-6 py-2.5 bg-primary text-primary-foreground font-semibold text-sm rounded-lg hover:opacity-90 active:opacity-80 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
        >
          {isAnalyzing ? (
            <>
              <span className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full spinner" />
              Analyzing...
            </>
          ) : (
            <>
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
              </svg>
              Analyze Match
            </>
          )}
        </button>
      </div>

      {inputError && (
        <p data-testid="input-error" className="mt-2 text-xs text-destructive">{inputError}</p>
      )}
    </div>
  );
}
