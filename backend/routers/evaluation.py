"""Evaluation API routes - score and analyze content quality."""

import uuid
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from database import get_db, Session as DBSession, Generation, Evaluation
from schemas import EvaluationRequest, EvaluationResponse
from agents.evaluation_agent import evaluate_content

router = APIRouter(prefix="/api/evaluate", tags=["evaluation"])


@router.post("/", response_model=EvaluationResponse)
async def evaluate(data: EvaluationRequest, db: AsyncSession = Depends(get_db)):
    """Evaluate content quality - either from a generation or direct content."""
    # Get session
    result = await db.execute(select(DBSession).where(DBSession.id == data.session_id))
    session = result.scalar_one_or_none()
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")

    # Determine content to evaluate
    content = data.content
    if data.generation_id:
        result = await db.execute(select(Generation).where(Generation.id == data.generation_id))
        gen = result.scalar_one_or_none()
        if not gen:
            raise HTTPException(status_code=404, detail="Generation not found")
        content = gen.content

    if not content:
        raise HTTPException(status_code=400, detail="No content to evaluate")

    # Run evaluation
    scores = await evaluate_content(
        content=content,
        topic=session.topic,
        content_type=session.mode,
    )

    # Save evaluation
    evaluation = Evaluation(
        id=str(uuid.uuid4()),
        session_id=data.session_id,
        generation_id=data.generation_id,
        clarity_score=scores["clarity_score"],
        structure_score=scores["structure_score"],
        depth_score=scores["depth_score"],
        overall_score=scores["overall_score"],
        suggestions=scores["suggestions"],
        detailed_feedback=scores["detailed_feedback"],
    )
    db.add(evaluation)
    await db.flush()
    await db.refresh(evaluation)

    return evaluation


@router.get("/history/{session_id}")
async def get_evaluation_history(session_id: str, db: AsyncSession = Depends(get_db)):
    """Get all evaluations for a session."""
    result = await db.execute(
        select(Evaluation)
        .where(Evaluation.session_id == session_id)
        .order_by(Evaluation.created_at.desc())
    )
    evaluations = result.scalars().all()
    return {
        "evaluations": [EvaluationResponse.model_validate(e) for e in evaluations],
        "total": len(evaluations),
    }
