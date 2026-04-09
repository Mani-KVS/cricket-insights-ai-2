"""
YouTube video downloader using yt-dlp.
Downloads cricket match videos for analysis.
"""

import asyncio
import os
import subprocess
import tempfile
import logging

logger = logging.getLogger(__name__)


async def download_youtube_video(url: str, output_dir: str = "uploads") -> str:
    """
    Download a YouTube video using yt-dlp.

    Args:
        url: YouTube video URL
        output_dir: Directory to save the downloaded video

    Returns:
        Path to the downloaded video file

    Raises:
        RuntimeError: If download fails
    """
    os.makedirs(output_dir, exist_ok=True)

    # Sanitize URL
    if not url.startswith(("https://", "http://")):
        raise ValueError(f"Invalid URL: {url}")

    output_template = os.path.join(output_dir, "%(id)s.%(ext)s")

    cmd = [
        "yt-dlp",
        "--format", "bestvideo[ext=mp4]+bestaudio[ext=m4a]/best[ext=mp4]/best",
        "--output", output_template,
        "--no-playlist",
        "--max-filesize", "500M",
        "--socket-timeout", "30",
        url
    ]

    logger.info(f"Downloading video from: {url}")

    try:
        proc = await asyncio.create_subprocess_exec(
            *cmd,
            stdout=asyncio.subprocess.PIPE,
            stderr=asyncio.subprocess.PIPE,
        )
        stdout, stderr = await asyncio.wait_for(proc.communicate(), timeout=300)

        if proc.returncode != 0:
            error_msg = stderr.decode("utf-8", errors="replace")
            raise RuntimeError(f"yt-dlp download failed: {error_msg}")

        # Find the downloaded file
        output_lines = stdout.decode("utf-8", errors="replace").split("\n")
        for line in output_lines:
            if "Destination:" in line or "[download]" in line:
                parts = line.split("Destination:")
                if len(parts) > 1:
                    filepath = parts[1].strip()
                    if os.path.exists(filepath):
                        logger.info(f"Downloaded video to: {filepath}")
                        return filepath

        # Fallback: find most recent mp4 in output dir
        files = [
            os.path.join(output_dir, f)
            for f in os.listdir(output_dir)
            if f.endswith((".mp4", ".webm", ".mkv"))
        ]
        if files:
            latest = max(files, key=os.path.getmtime)
            logger.info(f"Found downloaded video: {latest}")
            return latest

        raise RuntimeError("Could not find downloaded video file")

    except asyncio.TimeoutError:
        raise RuntimeError("YouTube download timed out after 5 minutes")
    except FileNotFoundError:
        raise RuntimeError(
            "yt-dlp not found. Install it with: pip install yt-dlp"
        )
