"""Research API routes - handles document upload and RAG-based research."""

import uuid
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from database import get_db, Session as DBSession, Document
from schemas import ResearchRequest, ResearchResponse, DocumentResponse
from services.file_handler import process_uploaded_file
from rag.vector_store import add_documents_to_store, get_session_collection
from agents.research_agent import research

router = APIRouter(prefix="/api/research", tags=["research"])


@router.post("/upload/{session_id}", response_model=DocumentResponse)
async def upload_document(
    session_id: str,
    file: UploadFile = File(...),
    db: AsyncSession = Depends(get_db),
):
    """Upload a document for RAG ingestion into a session."""
    # Verify session exists
    result = await db.execute(select(DBSession).where(DBSession.id == session_id))
    session = result.scalar_one_or_none()
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")

    # Process the file
    file_content = await file.read()
    extracted_text, file_type = await process_uploaded_file(file_content, file.filename)

    # Add to vector store
    collection = get_session_collection(session_id)
    chunk_count = add_documents_to_store(
        texts=[extracted_text],
        metadatas=[{"filename": file.filename, "session_id": session_id, "file_type": file_type}],
        collection_name=collection,
    )

    # Save document record
    doc = Document(
        id=str(uuid.uuid4()),
        session_id=session_id,
        filename=file.filename,
        file_type=file_type,
        content=extracted_text[:5000],  # Store first 5000 chars in DB
        chunk_count=chunk_count,
    )
    db.add(doc)
    await db.flush()
    await db.refresh(doc)

    # Update session status
    session.status = "researching"
    await db.flush()

    return doc


@router.post("/search", response_model=ResearchResponse)
async def perform_research(data: ResearchRequest, db: AsyncSession = Depends(get_db)):
    """Perform RAG-based research on the session's topic."""
    # Get session
    result = await db.execute(select(DBSession).where(DBSession.id == data.session_id))
    session = result.scalar_one_or_none()
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")

    # Perform research
    research_result = await research(
        topic=session.topic,
        session_id=data.session_id,
        query=data.query or "",
    )

    # Update session status
    session.status = "researching"
    await db.flush()

    return ResearchResponse(
        session_id=data.session_id,
        findings=research_result["findings"],
        sources=research_result["sources"],
        summary=research_result["summary"],
    )


@router.get("/documents/{session_id}")
async def get_session_documents(session_id: str, db: AsyncSession = Depends(get_db)):
    """Get all documents uploaded to a session."""
    result = await db.execute(select(Document).where(Document.session_id == session_id))
    documents = result.scalars().all()
    return {"documents": [DocumentResponse.model_validate(d) for d in documents]}
