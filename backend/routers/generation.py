"""Content generation API routes - handles generation and HITL feedback loop."""

import uuid
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func

from database import get_db, Session as DBSession, Generation
from schemas import GenerateRequest, FeedbackRequest, GenerationResponse
from agents.graph import research_workflow, regeneration_workflow
from services.latex_converter import markdown_to_latex

router = APIRouter(prefix="/api/generate", tags=["generation"])


@router.post("/", response_model=GenerationResponse)
async def generate(data: GenerateRequest, db: AsyncSession = Depends(get_db)):
    """Run the full research → generate → evaluate pipeline via LangGraph."""
    # Get session
    result = await db.execute(select(DBSession).where(DBSession.id == data.session_id))
    session = result.scalar_one_or_none()
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")

    mode = data.mode or session.mode
    template = data.template or session.template

    # Update session status
    session.status = "generating"
    await db.flush()

    # Run the LangGraph workflow
    initial_state = {
        "session_id": data.session_id,
        "topic": session.topic,
        "mode": mode,
        "template": template,
        "constraints": session.constraints,
        "additional_context": data.additional_context or "",
        "version": 0,
        "current_step": "start",
        "research_summary": None,
        "research_findings": None,
        "research_sources": None,
        "generated_content": None,
        "feedback": None,
        "action": None,
        "previous_content": None,
        "evaluation": None,
        "error": None,
    }

    final_state = await research_workflow.ainvoke(initial_state)

    if final_state.get("error") and not final_state.get("generated_content"):
        raise HTTPException(status_code=500, detail=f"Generation failed: {final_state['error']}")

    # Save generated content
    gen = Generation(
        id=str(uuid.uuid4()),
        session_id=data.session_id,
        version=final_state.get("version", 1),
        content=final_state.get("generated_content", ""),
        mode=mode,
        template=template,
        status="generated",
        metadata_={
            "sources": final_state.get("research_sources", []),
            "evaluation": final_state.get("evaluation"),
        },
    )
    db.add(gen)

    # Update session
    session.status = "reviewing"
    await db.flush()
    await db.refresh(gen)

    return gen


@router.post("/feedback", response_model=GenerationResponse)
async def submit_feedback(data: FeedbackRequest, db: AsyncSession = Depends(get_db)):
    """Submit HITL feedback to regenerate content."""
    # Get session
    result = await db.execute(select(DBSession).where(DBSession.id == data.session_id))
    session = result.scalar_one_or_none()
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")

    # Get the generation being reviewed
    result = await db.execute(select(Generation).where(Generation.id == data.generation_id))
    generation = result.scalar_one_or_none()
    if not generation:
        raise HTTPException(status_code=404, detail="Generation not found")

    if data.action == "accept":
        # Accept the generation
        generation.status = "accepted"
        generation.feedback = data.feedback
        session.status = "completed"
        await db.flush()
        await db.refresh(generation)
        return generation

    elif data.action == "reject":
        generation.status = "rejected"
        generation.feedback = data.feedback
        await db.flush()
        await db.refresh(generation)
        return generation

    # Regenerate with feedback
    generation.status = "regenerating"
    generation.feedback = data.feedback
    await db.flush()

    # Get current max version
    result = await db.execute(
        select(func.max(Generation.version)).where(Generation.session_id == data.session_id)
    )
    max_version = result.scalar() or 1

    # Run regeneration workflow
    regen_state = {
        "session_id": data.session_id,
        "topic": session.topic,
        "mode": generation.mode,
        "template": generation.template,
        "constraints": session.constraints,
        "additional_context": "",
        "version": max_version,
        "current_step": "regenerating",
        "research_summary": generation.metadata_.get("sources", "") if generation.metadata_ else "",
        "research_findings": None,
        "research_sources": None,
        "generated_content": generation.content,
        "previous_content": generation.content,
        "feedback": data.feedback,
        "action": "regenerate",
        "evaluation": None,
        "error": None,
    }

    final_state = await regeneration_workflow.ainvoke(regen_state)

    if final_state.get("error") and not final_state.get("generated_content"):
        raise HTTPException(status_code=500, detail=f"Regeneration failed: {final_state['error']}")

    # Save new generation version
    new_gen = Generation(
        id=str(uuid.uuid4()),
        session_id=data.session_id,
        version=final_state.get("version", max_version + 1),
        content=final_state.get("generated_content", ""),
        mode=generation.mode,
        template=generation.template,
        status="generated",
        metadata_={
            "previous_generation_id": data.generation_id,
            "feedback_applied": data.feedback,
            "evaluation": final_state.get("evaluation"),
        },
    )
    db.add(new_gen)
    session.status = "reviewing"
    await db.flush()
    await db.refresh(new_gen)

    return new_gen


@router.get("/history/{session_id}")
async def get_generation_history(session_id: str, db: AsyncSession = Depends(get_db)):
    """Get all generation versions for a session (version tracking)."""
    result = await db.execute(
        select(Generation)
        .where(Generation.session_id == session_id)
        .order_by(Generation.version.asc())
    )
    generations = result.scalars().all()
    return {
        "generations": [GenerationResponse.model_validate(g) for g in generations],
        "total_versions": len(generations),
    }


@router.get("/latex/{generation_id}")
async def get_latex_code(generation_id: str, db: AsyncSession = Depends(get_db)):
    """Convert a generation's markdown content to LaTeX."""
    result = await db.execute(select(Generation).where(Generation.id == generation_id))
    gen = result.scalar_one_or_none()
    if not gen:
        raise HTTPException(status_code=404, detail="Generation not found")
    
    # Get session for title
    result = await db.execute(select(DBSession).where(DBSession.id == gen.session_id))
    session = result.scalar_one_or_none()
    title = session.title if session else "Researcify AI Report"
    
    latex_code = markdown_to_latex(gen.content, title=title)
    return {"latex_code": latex_code}
