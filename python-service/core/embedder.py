"""
Embedding and ChromaDB storage.
Uses sentence-transformers for embeddings and ChromaDB for persistent vector storage.
"""

import chromadb
from sentence_transformers import SentenceTransformer
from pathlib import Path


CHROMA_DIR = Path(__file__).parent.parent / "chroma_db"
CHROMA_DIR.mkdir(exist_ok=True)

# Singleton instances
_embedding_model = None
_chroma_client = None


def get_embedding_model() -> SentenceTransformer:
    """Load and cache the sentence-transformers model."""
    global _embedding_model
    if _embedding_model is None:
        print("[Embedder] Loading sentence-transformers model: all-MiniLM-L6-v2")
        _embedding_model = SentenceTransformer("all-MiniLM-L6-v2")
    return _embedding_model


def get_chroma_client() -> chromadb.ClientAPI:
    """Get or create a persistent ChromaDB client."""
    global _chroma_client
    if _chroma_client is None:
        _chroma_client = chromadb.PersistentClient(path=str(CHROMA_DIR))
    return _chroma_client


def get_collection_name(video_id: str) -> str:
    """Generate a ChromaDB collection name for a video."""
    # ChromaDB collection names must be 3-63 chars, alphanumeric + underscores
    name = f"video_{video_id}"
    return name[:63]


def embed_and_store(video_id: str, chunks: list) -> int:
    """
    Embed transcript chunks and store in ChromaDB.
    
    Args:
        video_id: YouTube video ID
        chunks: List of chunk dicts from chunker
    
    Returns:
        Number of chunks stored
    """
    model = get_embedding_model()
    client = get_chroma_client()
    collection_name = get_collection_name(video_id)

    # Delete existing collection if re-indexing
    try:
        client.delete_collection(collection_name)
    except Exception:
        pass

    collection = client.create_collection(
        name=collection_name,
        metadata={"hnsw:space": "cosine"},
    )

    # Prepare data for ChromaDB
    texts = [chunk["text"] for chunk in chunks]
    ids = [f"{video_id}_chunk_{chunk['chunk_index']}" for chunk in chunks]
    metadatas = [
        {
            "video_id": video_id,
            "chunk_index": chunk["chunk_index"],
            "start_time": chunk["start_time"],
            "end_time": chunk["end_time"],
            "start_formatted": chunk["start_formatted"],
            "end_formatted": chunk["end_formatted"],
        }
        for chunk in chunks
    ]

    # Generate embeddings
    print(f"[Embedder] Generating embeddings for {len(texts)} chunks...")
    embeddings = model.encode(texts, show_progress_bar=False).tolist()

    # Store in ChromaDB
    collection.add(
        ids=ids,
        documents=texts,
        embeddings=embeddings,
        metadatas=metadatas,
    )

    print(f"[Embedder] Stored {len(chunks)} chunks in collection '{collection_name}'")
    return len(chunks)


def search_chunks(video_id: str, query: str, top_k: int = 3) -> list:
    """
    Search ChromaDB for the most relevant chunks.
    
    Args:
        video_id: YouTube video ID
        query: User's question
        top_k: Number of results to return
    
    Returns:
        List of result dicts with: text, start_time, end_time, 
        start_formatted, end_formatted, score
    """
    model = get_embedding_model()
    client = get_chroma_client()
    collection_name = get_collection_name(video_id)

    try:
        collection = client.get_collection(collection_name)
    except Exception:
        raise ValueError(f"No index found for video: {video_id}")

    # Embed the query
    query_embedding = model.encode([query]).tolist()

    # Search
    results = collection.query(
        query_embeddings=query_embedding,
        n_results=min(top_k, collection.count()),
        include=["documents", "metadatas", "distances"],
    )

    # Format results
    search_results = []
    if results and results["documents"]:
        for i, (doc, meta, dist) in enumerate(zip(
            results["documents"][0],
            results["metadatas"][0],
            results["distances"][0],
        )):
            # ChromaDB returns distances (lower = more similar for cosine)
            # Convert to similarity score (1 - distance for cosine)
            score = round(1 - dist, 4) if dist <= 1 else round(1 / (1 + dist), 4)
            search_results.append({
                "text": doc,
                "start_time": meta["start_time"],
                "end_time": meta["end_time"],
                "start_formatted": meta["start_formatted"],
                "end_formatted": meta["end_formatted"],
                "score": score,
            })

    return search_results


def list_indexed_videos() -> list:
    """List all video IDs that have been indexed in ChromaDB."""
    client = get_chroma_client()
    collections = client.list_collections()
    video_ids = []
    for col in collections:
        name = col.name if hasattr(col, 'name') else str(col)
        if name.startswith("video_"):
            video_ids.append(name.replace("video_", "", 1))
    return video_ids


def delete_video_index(video_id: str) -> bool:
    """Delete a video's index from ChromaDB."""
    client = get_chroma_client()
    collection_name = get_collection_name(video_id)
    try:
        client.delete_collection(collection_name)
        return True
    except Exception:
        return False
