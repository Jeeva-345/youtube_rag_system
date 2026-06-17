"""
Process router — handles video indexing pipeline.
POST /process: download → transcribe → chunk → embed → store
"""

import os
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from dotenv import load_dotenv

from core.downloader import download_audio, extract_video_id, DOWNLOADS_DIR
from core.transcriber import transcribe_audio, TRANSCRIPTS_DIR
from core.chunker import chunk_transcript
from core.embedder import embed_and_store, delete_video_index

load_dotenv()

router = APIRouter()


class ProcessRequest(BaseModel):
    url: str
    whisper_model: str = "base"
    chunk_window: int = 60
    chunk_overlap: int = 10


class ProcessResponse(BaseModel):
    video_id: str
    title: str
    duration: int
    chunks: int
    language: str
    thumbnail: str
    url: str
    status: str


@router.post("/process", response_model=ProcessResponse)
async def process_video(request: ProcessRequest):
    """
    Full RAG indexing pipeline for a YouTube video.
    
    Steps:
    1. Download audio via yt-dlp
    2. Transcribe with Whisper
    3. Chunk transcript into time windows
    4. Embed chunks and store in ChromaDB
    """
    try:
        # Validate URL
        try:
            video_id = extract_video_id(request.url)
        except ValueError as e:
            raise HTTPException(status_code=400, detail=str(e))

        # Step 1: Download audio
        print(f"[Pipeline] Step 1: Downloading audio for {video_id}...")
        video_info = download_audio(request.url)

        # Step 2: Transcribe
        whisper_model = request.whisper_model or os.getenv("WHISPER_MODEL", "base")
        print(f"[Pipeline] Step 2: Transcribing with Whisper ({whisper_model})...")
        transcript = transcribe_audio(
            video_info["filepath"],
            video_id,
            model_name=whisper_model,
        )

        # Step 3: Chunk
        chunk_window = request.chunk_window or int(os.getenv("CHUNK_WINDOW", "60"))
        chunk_overlap = request.chunk_overlap or int(os.getenv("CHUNK_OVERLAP", "10"))
        print(f"[Pipeline] Step 3: Chunking transcript...")
        chunks = chunk_transcript(
            transcript["segments"],
            window_seconds=chunk_window,
            overlap_seconds=chunk_overlap,
        )

        # Step 4: Embed and store
        print(f"[Pipeline] Step 4: Embedding and indexing...")
        num_chunks = embed_and_store(video_id, chunks)

        print(f"[Pipeline] ✅ Complete! {num_chunks} chunks indexed for '{video_info['title']}'")

        return ProcessResponse(
            video_id=video_id,
            title=video_info["title"],
            duration=video_info["duration"],
            chunks=num_chunks,
            language=transcript.get("language", "en"),
            thumbnail=video_info["thumbnail"],
            url=video_info["url"],
            status="ready",
        )

    except HTTPException:
        raise
    except Exception as e:
        print(f"[Pipeline] ❌ Error: {e}")
        raise HTTPException(status_code=500, detail=f"Pipeline failed: {str(e)}")


@router.delete("/process/{video_id}")
async def delete_video_data(video_id: str):
    """Delete a video's index, audio, and transcript cache."""
    try:
        # Delete ChromaDB index
        deleted_index = delete_video_index(video_id)

        # Delete downloaded audio
        download_path = DOWNLOADS_DIR / f"{video_id}.mp3"
        if download_path.exists():
            download_path.unlink()

        # Delete cached transcript
        transcript_path = TRANSCRIPTS_DIR / f"{video_id}.json"
        if transcript_path.exists():
            transcript_path.unlink()

        return {
            "success": True,
            "message": f"Successfully deleted video {video_id} assets",
            "deleted_index": deleted_index
        }
    except Exception as e:
        print(f"[Delete] Error: {e}")
        raise HTTPException(status_code=500, detail=f"Delete failed: {str(e)}")
