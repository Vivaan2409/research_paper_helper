"""Pydantic schemas for API request/response validation."""

from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime


# ─── Session Schemas ───

class SessionCreate(BaseModel):
    topic: str = Field(..., min_length=3, description="Research topic")
    mode: str = Field(default="report", description="Output mode: blog, report, paper, presentation, mindmap")
    template: Optional[str] = Field(default=None, description="Template: ieee, acm, springer, elsevier")
    constraints: Optional[dict] = Field(default=None, description="Custom constraints like tone, length")


class SessionResponse(BaseModel):
    id: str
    title: str
    topic: str
    mode: str
    template: Optional[str]
    constraints: Optional[dict]
    status: str
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


class SessionListResponse(BaseModel):
    sessions: List[SessionResponse]
    total: int


# ─── Generation Schemas ───

class GenerateRequest(BaseModel):
    session_id: str
    mode: Optional[str] = None  # Override session mode
    template: Optional[str] = None  # Override session template
    additional_context: Optional[str] = None


class FeedbackRequest(BaseModel):
    session_id: str
    generation_id: str
    feedback: str = Field(..., min_length=1, description="User feedback for regeneration")
    action: str = Field(default="regenerate", description="accept, reject, regenerate")


class GenerationResponse(BaseModel):
    id: str
    session_id: str
    version: int
    content: str
    mode: str
    template: Optional[str]
    feedback: Optional[str]
    status: str
    metadata_: Optional[dict] = Field(default=None, alias="metadata_")
    created_at: datetime

    class Config:
        from_attributes = True


# ─── Evaluation Schemas ───

class EvaluationRequest(BaseModel):
    session_id: str
    generation_id: Optional[str] = None
    content: Optional[str] = None  # Direct content to evaluate


class EvaluationResponse(BaseModel):
    id: str
    session_id: str
    generation_id: Optional[str]
    clarity_score: float
    structure_score: float
    depth_score: float
    overall_score: float
    suggestions: Optional[list]
    detailed_feedback: Optional[str]
    created_at: datetime

    class Config:
        from_attributes = True


# ─── Research Schemas ───

class ResearchRequest(BaseModel):
    session_id: str
    query: Optional[str] = None  # Override topic for specific queries


class ResearchResponse(BaseModel):
    session_id: str
    findings: List[dict]
    sources: List[str]
    summary: str


# ─── Document Upload ───

class DocumentResponse(BaseModel):
    id: str
    session_id: str
    filename: str
    file_type: str
    chunk_count: int
    created_at: datetime

    class Config:
        from_attributes = True


# ─── Mind Map ───

class MindMapNode(BaseModel):
    id: str
    label: str
    description: Optional[str] = None
    children: List["MindMapNode"] = []


class MindMapResponse(BaseModel):
    session_id: str
    topic: str
    nodes: List[MindMapNode]
    edges: List[dict]


MindMapNode.model_rebuild()
