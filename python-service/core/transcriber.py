"""
Whisper-based audio transcription.
Transcribes audio files and caches results as JSON.
"""

import json
import os
import whisper
from pathlib import Path


TRANSCRIPTS_DIR = Path(__file__).parent.parent / "transcripts"
TRANSCRIPTS_DIR.mkdir(exist_ok=True)

# Cache the model to avoid reloading
_model_cache = {}


def get_model(model_name: str = "base"):
    """Load and cache a Whisper model."""
    if model_name not in _model_cache:
        print(f"[Transcriber] Loading Whisper model: {model_name}")
        _model_cache[model_name] = whisper.load_model(model_name)
    return _model_cache[model_name]


def transcribe_audio(filepath: str, video_id: str, model_name: str = "base") -> dict:
    """
    Transcribe an audio file using Whisper.
    
    Caches the result as JSON to avoid re-transcription.
    
    Returns:
        dict with keys: video_id, language, segments
        Each segment has: start, end, text
    """
    cache_path = TRANSCRIPTS_DIR / f"{video_id}.json"

    # Return cached transcript if it exists
    if cache_path.exists():
        print(f"[Transcriber] Using cached transcript for {video_id}")
        with open(cache_path, "r", encoding="utf-8") as f:
            return json.load(f)

    # Transcribe
    print(f"[Transcriber] Transcribing {filepath} with model '{model_name}'...")
    model = get_model(model_name)
    result = model.transcribe(
        filepath,
        verbose=False,
        word_timestamps=False,
    )

    # Structure the output
    transcript = {
        "video_id": video_id,
        "language": result.get("language", "en"),
        "text": result.get("text", ""),
        "segments": [
            {
                "start": seg["start"],
                "end": seg["end"],
                "text": seg["text"].strip(),
            }
            for seg in result.get("segments", [])
            if seg["text"].strip()
        ],
    }

    # Cache to disk
    with open(cache_path, "w", encoding="utf-8") as f:
        json.dump(transcript, f, ensure_ascii=False, indent=2)

    print(f"[Transcriber] Transcription complete: {len(transcript['segments'])} segments")
    return transcript
