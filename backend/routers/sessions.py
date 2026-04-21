"""Session management API routes."""

import uuid
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from database import get_db, Session as DBSession
from schemas import SessionCreate, SessionResponse, SessionListResponse

router = APIRouter(prefix="/api/sessions", tags=["sessions"])


@router.post("/", response_model=SessionResponse)
async def create_session(data: SessionCreate, db: AsyncSession = Depends(get_db)):
    """Create a new research session."""
    session = DBSession(
        id=str(uuid.uuid4()),
        title=data.topic[:100],
        topic=data.topic,
        mode=data.mode,
        template=data.template,
        constraints=data.constraints,
        status="created",
    )
    db.add(session)
    await db.flush()
    await db.refresh(session)
    return session


@router.get("/", response_model=SessionListResponse)
async def list_sessions(db: AsyncSession = Depends(get_db)):
    """List all research sessions."""
    result = await db.execute(select(DBSession).order_by(DBSession.created_at.desc()))
    sessions = result.scalars().all()
    return SessionListResponse(sessions=sessions, total=len(sessions))


@router.get("/{session_id}", response_model=SessionResponse)
async def get_session(session_id: str, db: AsyncSession = Depends(get_db)):
    """Get a specific session by ID."""
    result = await db.execute(select(DBSession).where(DBSession.id == session_id))
    session = result.scalar_one_or_none()
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")
    return session


@router.delete("/{session_id}")
async def delete_session(session_id: str, db: AsyncSession = Depends(get_db)):
    """Delete a session and all associated data."""
    result = await db.execute(select(DBSession).where(DBSession.id == session_id))
    session = result.scalar_one_or_none()
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")
    await db.delete(session)
    return {"message": "Session deleted", "id": session_id}
