"""
YouTube audio downloader using yt-dlp.
Downloads audio as MP3 and extracts video metadata.
"""

import os
import re
import yt_dlp
from pathlib import Path

print(f"[DEBUG] downloader.py loaded, yt-dlp version: {yt_dlp.version.__version__}")


DOWNLOADS_DIR = Path(__file__).parent.parent / "downloads"
DOWNLOADS_DIR.mkdir(exist_ok=True)


def extract_video_id(url: str) -> str:
    """Extract YouTube video ID from various URL formats."""
    patterns = [
        r"(?:v=|\/videos\/|embed\/|youtu\.be\/|\/v\/|\/e\/|watch\?v=|&v=)([a-zA-Z0-9_-]{11})",
        r"^([a-zA-Z0-9_-]{11})$",
    ]
    for pattern in patterns:
        match = re.search(pattern, url)
        if match:
            return match.group(1)
    raise ValueError(f"Could not extract video ID from URL: {url}")


def download_audio(url: str) -> dict:
    """
    Download audio from a YouTube video.
    
    Returns:
        dict with keys: video_id, title, duration, filepath, thumbnail, url
    """
    video_id = extract_video_id(url)
    output_path = str(DOWNLOADS_DIR / f"{video_id}.%(ext)s")

    ydl_opts = {
        "format": "bestaudio[ext=m4a]/bestaudio/best",
        "outtmpl": output_path,
        "postprocessors": [
            {
                "key": "FFmpegExtractAudio",
                "preferredcodec": "mp3",
                "preferredquality": "192",
            }
        ],
        "quiet": False,
        "no_warnings": False,
        "extract_flat": False,
        "js_runtimes": {"node": {}},
    }

    with yt_dlp.YoutubeDL(ydl_opts) as ydl:
        info = ydl.extract_info(url, download=True)

    filepath = DOWNLOADS_DIR / f"{video_id}.mp3"

    # Build thumbnail URL
    thumbnail = info.get("thumbnail", f"https://img.youtube.com/vi/{video_id}/0.jpg")

    return {
        "video_id": video_id,
        "title": info.get("title", "Unknown Title"),
        "duration": info.get("duration", 0),
        "filepath": str(filepath),
        "thumbnail": thumbnail,
        "url": f"https://www.youtube.com/watch?v={video_id}",
        "language": info.get("language", "en") or "en",
    }
