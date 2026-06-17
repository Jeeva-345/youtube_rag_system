"""
RAG retriever — searches ChromaDB and calls LLM to generate answers.
Supports Groq, OpenAI, and Ollama backends.
"""

import os
from dotenv import load_dotenv
from core.embedder import search_chunks

load_dotenv()


def build_rag_prompt(question: str, chunks: list) -> str:
    """Build a RAG prompt with transcript context."""
    context_parts = []
    for i, chunk in enumerate(chunks, 1):
        start = chunk["start_formatted"]
        end = chunk["end_formatted"]
        text = chunk["text"]
        context_parts.append(f"[Segment {i} | {start} → {end}] {text}")

    context = "\n\n".join(context_parts)

    prompt = f"""You are an AI assistant answering questions about a YouTube video.
Use ONLY the transcript segments below to answer the question.
Always cite timestamps like [MM:SS] when referencing specific parts of the video.
If the answer cannot be found in the provided transcript segments, say "I couldn't find that information in this video."

TRANSCRIPT SEGMENTS:
{context}

QUESTION: {question}

ANSWER:"""
    return prompt


def call_groq(prompt: str) -> str:
    """Call Groq API with Llama3-70b."""
    from groq import Groq

    api_key = os.getenv("GROQ_API_KEY")
    if not api_key or api_key.startswith("gsk_your"):
        raise ValueError("GROQ_API_KEY is not set. Please add it to python-service/.env")

    client = Groq(api_key=api_key)
    response = client.chat.completions.create(
        model="llama-3.3-70b-versatile",
        messages=[
            {"role": "system", "content": "You are a helpful assistant that answers questions about YouTube video content based on transcript segments. Always cite timestamps."},
            {"role": "user", "content": prompt},
        ],
        temperature=0.3,
        max_tokens=1024,
    )
    return response.choices[0].message.content


def call_openai(prompt: str) -> str:
    """Call OpenAI API with GPT-4o."""
    from openai import OpenAI

    api_key = os.getenv("OPENAI_API_KEY")
    if not api_key or api_key.startswith("sk-your"):
        raise ValueError("OPENAI_API_KEY is not set. Please add it to python-service/.env")

    client = OpenAI(api_key=api_key)
    response = client.chat.completions.create(
        model="gpt-4o",
        messages=[
            {"role": "system", "content": "You are a helpful assistant that answers questions about YouTube video content based on transcript segments. Always cite timestamps."},
            {"role": "user", "content": prompt},
        ],
        temperature=0.3,
        max_tokens=1024,
    )
    return response.choices[0].message.content


def call_ollama(prompt: str) -> str:
    """Call Ollama local API."""
    import httpx

    model = os.getenv("OLLAMA_MODEL", "llama3")
    base_url = os.getenv("OLLAMA_BASE_URL", "http://localhost:11434")

    response = httpx.post(
        f"{base_url}/api/chat",
        json={
            "model": model,
            "messages": [
                {"role": "system", "content": "You are a helpful assistant that answers questions about YouTube video content based on transcript segments. Always cite timestamps."},
                {"role": "user", "content": prompt},
            ],
            "stream": False,
        },
        timeout=120.0,
    )
    response.raise_for_status()
    return response.json()["message"]["content"]


def ask_question(video_id: str, question: str, top_k: int = 3) -> dict:
    """
    Full RAG pipeline: search → build prompt → call LLM → format response.
    
    Args:
        video_id: YouTube video ID
        question: User's question
        top_k: Number of chunks to retrieve
    
    Returns:
        dict with: answer, sources
    """
    # Step 1: Retrieve relevant chunks
    chunks = search_chunks(video_id, question, top_k)

    if not chunks:
        return {
            "answer": "I couldn't find any relevant content in this video to answer your question.",
            "sources": [],
        }

    # Step 2: Build RAG prompt
    prompt = build_rag_prompt(question, chunks)

    # Step 3: Call LLM
    backend = os.getenv("LLM_BACKEND", "groq").lower()
    
    if backend == "groq":
        answer = call_groq(prompt)
    elif backend == "openai":
        answer = call_openai(prompt)
    elif backend == "ollama":
        answer = call_ollama(prompt)
    else:
        raise ValueError(f"Unknown LLM backend: {backend}")

    # Step 4: Format sources
    base_url = f"https://www.youtube.com/watch?v={video_id}"
    sources = []
    for chunk in chunks:
        start_seconds = int(chunk["start_time"])
        sources.append({
            "timestamp": chunk["start_formatted"],
            "text_preview": chunk["text"][:200] + ("..." if len(chunk["text"]) > 200 else ""),
            "youtube_link": f"{base_url}&t={start_seconds}s",
            "score": chunk["score"],
        })

    return {
        "answer": answer,
        "sources": sources,
    }
