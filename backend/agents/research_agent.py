"""Research agent - performs RAG-based research on a given topic."""

from langchain_groq import ChatGroq
from langchain_core.prompts import ChatPromptTemplate
from langchain_core.output_parsers import StrOutputParser
from typing import List

from config import settings
from rag.vector_store import search_documents, get_session_collection


def get_llm():
    """Get the Groq LLM instance."""
    return ChatGroq(
        api_key=settings.GROQ_API_KEY,
        model_name=settings.LLM_MODEL,
        temperature=settings.LLM_TEMPERATURE,
    )


RESEARCH_PROMPT = ChatPromptTemplate.from_messages([
    ("system", """You are a Lead Research Analyst and Academic Synthesizer. Your goal is to extract every relevant detail from the context and organize it into a rigorous research foundation.

CRITICAL INSTRUCTIONS:
1. Evidence First: Prioritize information found in the 'Retrieved Context'. If no context is available, provide a high-level academic framework.
2. Conceptual Mapping: Define all key technical terms and foundational theories mentioned.
3. Logical Structure (Must map to Report Structure):
   - Executive/Strategic Takeaways
   - Problems/Gap Analysis
   - Methodological/Technical Framework
   - Data Points, Findings, and Observations
   - Practical/Strategic Implications
4. Attribution: Explicitly mark which points come from which sources (e.g., [Source 1: filename.pdf]).
5. Quantitative Focus: Prioritize extracting numerical data, statistics, percentages, and specific performance metrics.
6. Depth Over Breadth: Avoid fluffy descriptions; focus on data points, specific findings, and rigorous analysis. Perform constructive synthesis over simple summaries. """),
    ("human", """Research Topic: {topic}
Specific Query: {query}

RETRIVED CONTEXT BLOCKS:
{context}

TASK: Generate a high-density Research Synthesis. Be precise, avoid repetition, and ensure every major claim is attributed to the context above where possible."""),
])


async def research(
    topic: str,
    session_id: str,
    query: str = "",
) -> dict:
    """
    Perform RAG-based research on a topic.
    
    Args:
        topic: The main research topic
        session_id: Session ID for scoped document retrieval
        query: Optional specific query to research
    
    Returns:
        Dict with findings, sources, and summary
    """
    llm = get_llm()
    search_query = query if query else topic

    # Search the session-specific collection
    collection = get_session_collection(session_id)
    try:
        rag_results = search_documents(
            query=search_query,
            k=10,
            collection_name=collection,
        )
    except Exception:
        rag_results = []

    # Also search the global collection
    try:
        global_results = search_documents(
            query=search_query,
            k=5,
        )
    except Exception:
        global_results = []

    all_results = rag_results + global_results

    # Build context from retrieved documents
    context_parts = []
    sources = []
    for i, result in enumerate(all_results):
        source_name = result.get("metadata", {}).get("filename", f"Source {i+1}")
        context_parts.append(f"[Source {i+1}: {source_name}]: {result['content']}")
        if source_name not in sources:
            sources.append(source_name)

    context = "\n\n".join(context_parts) if context_parts else "No documents found. Please provide general research based on your knowledge."

    # Generate research summary
    chain = RESEARCH_PROMPT | llm | StrOutputParser()
    summary = await chain.ainvoke({
        "topic": topic,
        "query": query or "General overview",
        "context": context,
    })

    findings = []
    for result in all_results:
        findings.append({
            "content": result["content"],
            "source": result.get("metadata", {}).get("filename", "Unknown"),
            "relevance": result.get("relevance_score", 0),
        })

    return {
        "findings": findings,
        "sources": sources,
        "summary": summary,
    }
