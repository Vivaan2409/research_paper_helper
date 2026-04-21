"""SQLAlchemy database models and setup for Researcify AI."""

import datetime
from sqlalchemy import Column, String, Text, Integer, Float, DateTime, ForeignKey, JSON
from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession, async_sessionmaker
from sqlalchemy.orm import DeclarativeBase, relationship

from config import settings


class Base(DeclarativeBase):
    pass


class Session(Base):
    """Research session model - tracks a complete research workflow."""
    __tablename__ = "sessions"

    id = Column(String, primary_key=True)
    title = Column(String(500), nullable=False)
    topic = Column(Text, nullable=False)
    mode = Column(String(50), default="report")  # blog, report, paper, presentation, mindmap
    template = Column(String(50), nullable=True)  # ieee, acm, springer, elsevier
    constraints = Column(JSON, nullable=True)  # tone, length, etc.
    status = Column(String(50), default="created")  # created, researching, generating, reviewing, completed
    created_at = Column(DateTime, default=datetime.datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.datetime.utcnow, onupdate=datetime.datetime.utcnow)

    # Relationships
    documents = relationship("Document", back_populates="session", cascade="all, delete-orphan")
    generations = relationship("Generation", back_populates="session", cascade="all, delete-orphan")
    evaluations = relationship("Evaluation", back_populates="session", cascade="all, delete-orphan")


class Document(Base):
    """Uploaded document model for RAG ingestion."""
    __tablename__ = "documents"

    id = Column(String, primary_key=True)
    session_id = Column(String, ForeignKey("sessions.id"), nullable=False)
    filename = Column(String(500), nullable=False)
    file_type = Column(String(20), nullable=False)  # pdf, docx, image, text
    content = Column(Text, nullable=True)  # Extracted text content
    chunk_count = Column(Integer, default=0)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    session = relationship("Session", back_populates="documents")


class Generation(Base):
    """Generated content model with version tracking for HITL."""
    __tablename__ = "generations"

    id = Column(String, primary_key=True)
    session_id = Column(String, ForeignKey("sessions.id"), nullable=False)
    version = Column(Integer, default=1)
    content = Column(Text, nullable=False)
    mode = Column(String(50), nullable=False)
    template = Column(String(50), nullable=True)
    feedback = Column(Text, nullable=True)  # User feedback for this version
    status = Column(String(50), default="generated")  # generated, accepted, rejected, regenerating
    metadata_ = Column("metadata", JSON, nullable=True)  # Citations, references, etc.
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    session = relationship("Session", back_populates="generations")


class Evaluation(Base):
    """Evaluation scores for generated or uploaded content."""
    __tablename__ = "evaluations"

    id = Column(String, primary_key=True)
    session_id = Column(String, ForeignKey("sessions.id"), nullable=False)
    generation_id = Column(String, nullable=True)
    clarity_score = Column(Float, default=0.0)
    structure_score = Column(Float, default=0.0)
    depth_score = Column(Float, default=0.0)
    overall_score = Column(Float, default=0.0)
    suggestions = Column(JSON, nullable=True)  # List of improvement suggestions
    detailed_feedback = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    session = relationship("Session", back_populates="evaluations")


# Database engine and session factory
engine = create_async_engine(settings.DATABASE_URL, echo=False)
async_session_factory = async_sessionmaker(engine, class_=AsyncSession, expire_on_commit=False)


async def init_db():
    """Create all tables."""
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)


async def get_db() -> AsyncSession:
    """Dependency to get database session."""
    async with async_session_factory() as session:
        try:
            yield session
            await session.commit()
        except Exception:
            await session.rollback()
            raise
        finally:
            await session.close()
