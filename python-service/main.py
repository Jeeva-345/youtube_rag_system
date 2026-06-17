"""
YouTube RAG Python Microservice — FastAPI Entry Point.

Provides two main endpoints:
  POST /process — Index a YouTube video (download → transcribe → chunk → embed)
  POST /ask     — Answer a question using RAG (search → LLM)
  GET  /health  — Health check
  GET  /videos  — List indexed video IDs
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv

from routers.process import router as process_router
from routers.ask import router as ask_router
from core.embedder import list_indexed_videos

load_dotenv()

app = FastAPI(
    title="YouTube RAG Microservice",
    description="Transcribe, index, and query YouTube videos using RAG",
    version="1.0.0",
)

# CORS — allow Node.js server and dev origins
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5000", "http://localhost:5173", "*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount routers
app.include_router(process_router, tags=["Process"])
app.include_router(ask_router, tags=["Ask"])


@app.get("/health")
async def health_check():
    """Check if the Python service is running."""
    return {"status": "ok", "service": "youtube-rag-python"}


@app.get("/videos")
async def get_indexed_videos():
    """List all video IDs that have been indexed in ChromaDB."""
    video_ids = list_indexed_videos()
    return {"videos": video_ids, "count": len(video_ids)}


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
