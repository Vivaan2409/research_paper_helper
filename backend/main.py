"""Researcify AI - FastAPI Backend Application.

Main entry point for the AI Research Assistant & Document Generator.
Orchestrates LangGraph workflows, RAG-based research, multi-format content generation,
HITL refinement, and evaluation scoring.
"""

import os
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from config import settings
from database import init_db


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Application startup and shutdown lifecycle."""
    # Startup
    print("🚀 Researcify AI Backend Starting...")
    await init_db()
    os.makedirs(settings.UPLOAD_DIR, exist_ok=True)
    os.makedirs(settings.CHROMA_PERSIST_DIR, exist_ok=True)
    print("✅ Database initialized")
    print(f"✅ Upload directory: {settings.UPLOAD_DIR}")
    print(f"✅ ChromaDB directory: {settings.CHROMA_PERSIST_DIR}")
    print(f"📡 LLM Model: {settings.LLM_MODEL}")
    print(f"📡 Embedding Model: {settings.EMBEDDING_MODEL}")
    if settings.LANGSMITH_TRACING:
        print(f"📊 LangSmith tracing enabled for project: {settings.LANGSMITH_PROJECT}")
    print("🎯 Researcify AI Backend Ready!")
    yield
    # Shutdown
    print("👋 Researcify AI Backend Shutting Down...")


app = FastAPI(
    title="Researcify AI",
    description="AI Research Assistant & Document Generator powered by LangGraph, RAG, and HITL",
    version="1.0.0",
    lifespan=lifespan,
)

# CORS Middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register routers
from routers import sessions, research, generation, evaluation

app.include_router(sessions.router)
app.include_router(research.router)
app.include_router(generation.router)
app.include_router(evaluation.router)


@app.get("/")
async def root():
    """Health check endpoint."""
    return {
        "name": "Researcify AI",
        "status": "running",
        "version": "1.0.0",
        "docs": "/docs",
    }


@app.get("/api/health")
async def health():
    """Detailed health check."""
    return {
        "status": "healthy",
        "llm_model": settings.LLM_MODEL,
        "embedding_model": settings.EMBEDDING_MODEL,
        "langsmith_enabled": settings.LANGSMITH_TRACING,
    }


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        "main:app",
        host=settings.HOST,
        port=settings.PORT,
        reload=True,
        reload_excludes=["venv/*", "**/__pycache__/*", "*.pyc"],
    )
