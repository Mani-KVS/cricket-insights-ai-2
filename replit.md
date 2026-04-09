# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Each package manages its own dependencies.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally

## Artifacts

### Cricket Analytics (`artifacts/cricket-analytics`)
- **Type**: react-vite web app
- **Preview path**: `/`
- **Purpose**: AI-powered cricket match analytics dashboard

**Frontend Features:**
- Input panel: YouTube URL or MP4/AVI file upload
- Dashboard renders ONLY after analysis is complete (empty state otherwise)
- Loading overlay with animated pipeline steps
- Summary cards (runs, fours, sixes, wickets, extras, strike rate)
- Run distribution bar chart (recharts)
- Over progression line chart (recharts)
- Interactive Wagon Wheel (HTML5 Canvas SVG, hover to see shot details)
- Ball trajectory visualization (Canvas side view with bounding boxes)
- 3D stadium visualization (Three.js via @react-three/fiber)
- Model comparison: YOLOv8 vs Hybrid (DeepSORT) with progress bars
- Analysis history panel

**Backend Routes** (in `artifacts/api-server/src/routes/analysis.ts`):
- `POST /api/analyze` — Accepts YouTube URL or video file, runs simulated analysis pipeline (proxies to Python backend if `PYTHON_API_URL` is set)
- `GET /api/analysis/:analysisId` — Get analysis by UUID
- `GET /api/analyses` — List all past analyses

### API Server (`artifacts/api-server`)
- **Type**: Node.js Express API server
- **Preview path**: `/api`

**Environment variables:**
- `PYTHON_API_URL` — Optional URL to Python FastAPI backend (default: http://localhost:8000). If not set, uses simulation mode.

### Python FastAPI Backend (`backend/`)
- **Location**: `backend/main.py`
- **Purpose**: Real AI pipeline using YOLOv8, DeepSORT, Kalman Filter
- **Run**: `pip install -r backend/requirements.txt && python backend/main.py`
- Falls back to simulation mode if AI dependencies not available

**AI Pipeline:**
1. Video download (yt-dlp for YouTube, or file upload)
2. Frame extraction (OpenCV)
3. Ball detection (YOLOv8)
4. Ball tracking (DeepSORT + Optical Flow)
5. Event detection (boundary/wicket classification)
6. Trajectory prediction (Kalman Filter)
7. Analytics generation (wagon wheel, over data, model metrics)

## Database Schema

### `analyses` table
Stores all analysis results with full JSON data (trajectory, wagon_wheel, over_data, model_comparison).

## Running Python Backend

See `backend/README.md` for setup instructions. Works on:
- Local dev (with GPU recommended)
- Google Colab (GPU via T4/A100)
- VS Code with Python extension
