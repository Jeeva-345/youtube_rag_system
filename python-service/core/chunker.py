"""
Transcript chunker.
Splits transcription segments into time-windowed chunks with overlap.
"""


def format_timestamp(seconds: float) -> str:
    """Convert seconds to MM:SS format."""
    minutes = int(seconds) // 60
    secs = int(seconds) % 60
    return f"{minutes:02d}:{secs:02d}"


def chunk_transcript(
    segments: list,
    window_seconds: int = 60,
    overlap_seconds: int = 10,
) -> list:
    """
    Chunk transcript segments into time windows.
    
    Args:
        segments: List of dicts with 'start', 'end', 'text' keys
        window_seconds: Length of each chunk window in seconds
        overlap_seconds: Overlap between consecutive chunks
    
    Returns:
        List of chunk dicts with:
        - chunk_index: int
        - start_time: float (seconds)
        - end_time: float (seconds)
        - start_formatted: str (MM:SS)
        - end_formatted: str (MM:SS)
        - text: str (combined text of all segments in window)
    """
    if not segments:
        return []

    # Find the total duration
    total_duration = max(seg["end"] for seg in segments)
    
    chunks = []
    chunk_index = 0
    window_start = 0.0
    step = window_seconds - overlap_seconds

    while window_start < total_duration:
        window_end = window_start + window_seconds

        # Collect all segments that overlap with this window
        window_texts = []
        for seg in segments:
            # Segment overlaps with window if it starts before window ends
            # and ends after window starts
            if seg["start"] < window_end and seg["end"] > window_start:
                window_texts.append(seg["text"])

        if window_texts:
            combined_text = " ".join(window_texts).strip()
            if combined_text:
                chunks.append({
                    "chunk_index": chunk_index,
                    "start_time": window_start,
                    "end_time": min(window_end, total_duration),
                    "start_formatted": format_timestamp(window_start),
                    "end_formatted": format_timestamp(min(window_end, total_duration)),
                    "text": combined_text,
                })
                chunk_index += 1

        window_start += step

    print(f"[Chunker] Created {len(chunks)} chunks "
          f"(window={window_seconds}s, overlap={overlap_seconds}s)")
    return chunks
