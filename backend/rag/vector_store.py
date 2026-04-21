"""ChromaDB vector store for RAG retrieval with document management."""

import chromadb
from langchain_community.vectorstores import Chroma
from langchain.text_splitter import RecursiveCharacterTextSplitter
from typing import List, Optional

from config import settings
from rag.embeddings import get_embedding_model

_chroma_client = None
_vector_store = None


def get_chroma_client() -> chromadb.PersistentClient:
    """Get or create the ChromaDB persistent client."""
    global _chroma_client
    if _chroma_client is None:
        _chroma_client = chromadb.PersistentClient(path=settings.CHROMA_PERSIST_DIR)
    return _chroma_client


def get_vector_store(collection_name: Optional[str] = None) -> Chroma:
    """Get or create the Chroma vector store with embeddings."""
    col_name = collection_name or settings.CHROMA_COLLECTION
    embeddings = get_embedding_model()
    return Chroma(
        collection_name=col_name,
        embedding_function=embeddings,
        persist_directory=settings.CHROMA_PERSIST_DIR,
    )


def chunk_text(text: str, chunk_size: int = 1000, chunk_overlap: int = 200) -> List[str]:
    """Split text into chunks for embedding."""
    splitter = RecursiveCharacterTextSplitter(
        chunk_size=chunk_size,
        chunk_overlap=chunk_overlap,
        length_function=len,
        separators=["\n\n", "\n", ". ", " ", ""],
    )
    return splitter.split_text(text)


def add_documents_to_store(
    texts: List[str],
    metadatas: Optional[List[dict]] = None,
    collection_name: Optional[str] = None,
) -> int:
    """Add text chunks to the vector store. Returns the number of chunks added."""
    store = get_vector_store(collection_name)
    chunks = []
    chunk_metadatas = []
    for i, text in enumerate(texts):
        text_chunks = chunk_text(text)
        for j, chunk in enumerate(text_chunks):
            chunks.append(chunk)
            meta = metadatas[i].copy() if metadatas and i < len(metadatas) else {}
            meta["chunk_index"] = j
            chunk_metadatas.append(meta)

    if chunks:
        store.add_texts(texts=chunks, metadatas=chunk_metadatas)
    return len(chunks)


def search_documents(
    query: str,
    k: int = 5,
    collection_name: Optional[str] = None,
    filter_dict: Optional[dict] = None,
) -> List[dict]:
    """Search the vector store and return relevant documents with scores."""
    store = get_vector_store(collection_name)
    results = store.similarity_search_with_relevance_scores(
        query=query,
        k=k,
        filter=filter_dict,
    )
    return [
        {
            "content": doc.page_content,
            "metadata": doc.metadata,
            "relevance_score": score,
        }
        for doc, score in results
    ]


def get_session_collection(session_id: str) -> str:
    """Get the collection name for a specific session."""
    return f"session_{session_id}"
