"""
Ask router — handles RAG question answering.
POST /ask: embed question → search ChromaDB → call LLM → return answer
"""

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import List, Optional

from core.retriever import ask_question

router = APIRouter()


class AskRequest(BaseModel):
    videoId: str
    question: str
    topK: int = 3


class Source(BaseModel):
    timestamp: str
    text_preview: str
    youtube_link: str
    score: float


class AskResponse(BaseModel):
    answer: str
    sources: List[Source]


@router.post("/ask", response_model=AskResponse)
async def ask(request: AskRequest):
    """
    Answer a question about a video using RAG.
    
    Steps:
    1. Embed the question
    2. Search ChromaDB for relevant chunks
    3. Build RAG prompt with context
    4. Call LLM to generate answer
    5. Return answer with source citations
    """
    try:
        if not request.question.strip():
            raise HTTPException(status_code=400, detail="Question cannot be empty")

        if not request.videoId.strip():
            raise HTTPException(status_code=400, detail="Video ID is required")

        result = ask_question(
            video_id=request.videoId,
            question=request.question,
            top_k=request.topK,
        )

        return AskResponse(
            answer=result["answer"],
            sources=[Source(**s) for s in result["sources"]],
        )

    except ValueError as e:
        print(f"[Ask] ValueError: {e}")
        raise HTTPException(status_code=404, detail=str(e))
    except Exception as e:
        print(f"[Ask] Error: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to answer question: {str(e)}")
