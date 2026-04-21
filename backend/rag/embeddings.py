"""Embedding model setup using sentence-transformers / HuggingFace BGE."""

from langchain_community.embeddings import HuggingFaceEmbeddings
from config import settings

_embedding_model = None


def get_embedding_model() -> HuggingFaceEmbeddings:
    """Get or create the singleton embedding model instance."""
    global _embedding_model
    if _embedding_model is None:
        _embedding_model = HuggingFaceEmbeddings(
            model_name=settings.EMBEDDING_MODEL,
            model_kwargs={"device": "cpu"},
            encode_kwargs={"normalize_embeddings": True},
        )
    return _embedding_model
