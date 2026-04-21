"""LangGraph workflow - orchestrates the full research → generate → evaluate → HITL pipeline."""

from langgraph.graph import StateGraph, END
from typing import TypedDict, Optional, List, Annotated
import operator

from agents.research_agent import research
from agents.generation_agent import generate_content, regenerate_content
from agents.evaluation_agent import evaluate_content


# ─── State Definition ───

class ResearchState(TypedDict):
    """State schema for the LangGraph research workflow."""
    # Input
    session_id: str
    topic: str
    mode: str  # blog, report, paper, presentation, mindmap
    template: Optional[str]
    constraints: Optional[dict]
    additional_context: Optional[str]

    # Research phase
    research_summary: Optional[str]
    research_findings: Optional[List[dict]]
    research_sources: Optional[List[str]]

    # Generation phase
    generated_content: Optional[str]
    version: int

    # HITL phase
    feedback: Optional[str]
    action: Optional[str]  # accept, reject, regenerate
    previous_content: Optional[str]

    # Evaluation phase
    evaluation: Optional[dict]

    # Flow control
    current_step: str
    error: Optional[str]


# ─── Node Functions ───

async def research_node(state: ResearchState) -> dict:
    """Perform RAG-based research on the topic."""
    try:
        result = await research(
            topic=state["topic"],
            session_id=state["session_id"],
            query=state.get("additional_context", ""),
        )
        return {
            "research_summary": result["summary"],
            "research_findings": result["findings"],
            "research_sources": result["sources"],
            "current_step": "research_complete",
        }
    except Exception as e:
        return {
            "research_summary": f"Research could not retrieve documents. Proceeding with LLM knowledge on: {state['topic']}",
            "research_findings": [],
            "research_sources": [],
            "current_step": "research_complete",
            "error": str(e),
        }


async def generate_node(state: ResearchState) -> dict:
    """Generate content based on research findings."""
    try:
        content = await generate_content(
            topic=state["topic"],
            research_summary=state.get("research_summary", ""),
            mode=state["mode"],
            template=state.get("template"),
            constraints=state.get("constraints"),
            additional_context=state.get("additional_context", ""),
        )
        return {
            "generated_content": content,
            "version": state.get("version", 0) + 1,
            "current_step": "generation_complete",
        }
    except Exception as e:
        return {
            "error": str(e),
            "current_step": "generation_error",
        }


async def regenerate_node(state: ResearchState) -> dict:
    """Regenerate content based on user feedback (HITL)."""
    try:
        content = await regenerate_content(
            topic=state["topic"],
            previous_content=state.get("previous_content", state.get("generated_content", "")),
            feedback=state.get("feedback", ""),
            research_summary=state.get("research_summary", ""),
            version=state.get("version", 1),
            mode=state["mode"],
            template=state.get("template"),
        )
        return {
            "generated_content": content,
            "previous_content": state.get("generated_content", ""),
            "version": state.get("version", 1) + 1,
            "current_step": "regeneration_complete",
            "feedback": None,
            "action": None,
        }
    except Exception as e:
        return {
            "error": str(e),
            "current_step": "regeneration_error",
        }


async def evaluate_node(state: ResearchState) -> dict:
    """Evaluate the generated content."""
    try:
        content = state.get("generated_content", "")
        scores = await evaluate_content(
            content=content,
            topic=state["topic"],
            content_type=state["mode"],
        )
        return {
            "evaluation": scores,
            "current_step": "evaluation_complete",
        }
    except Exception as e:
        return {
            "error": str(e),
            "current_step": "evaluation_error",
        }


# ─── Routing Functions ───

def should_evaluate(state: ResearchState) -> str:
    """After generation, decide whether to auto-evaluate."""
    if state.get("error"):
        return END
    return "evaluate"


def after_feedback(state: ResearchState) -> str:
    """Route based on user feedback action."""
    action = state.get("action", "")
    if action == "regenerate":
        return "regenerate"
    elif action == "accept":
        return END
    return END


# ─── Build the Graph ───

def build_research_graph() -> StateGraph:
    """Build and compile the LangGraph research workflow."""
    workflow = StateGraph(ResearchState)

    # Add nodes
    workflow.add_node("research", research_node)
    workflow.add_node("generate", generate_node)
    workflow.add_node("evaluate", evaluate_node)

    # Set entry point
    workflow.set_entry_point("research")

    # Add edges
    workflow.add_edge("research", "generate")
    workflow.add_conditional_edges("generate", should_evaluate, {"evaluate": "evaluate", END: END})
    workflow.add_edge("evaluate", END)

    return workflow.compile()


def build_regeneration_graph() -> StateGraph:
    """Build a graph specifically for the HITL regeneration loop."""
    workflow = StateGraph(ResearchState)

    workflow.add_node("regenerate", regenerate_node)
    workflow.add_node("evaluate", evaluate_node)

    workflow.set_entry_point("regenerate")
    workflow.add_edge("regenerate", "evaluate")
    workflow.add_edge("evaluate", END)

    return workflow.compile()


# Compiled graphs
research_workflow = build_research_graph()
regeneration_workflow = build_regeneration_graph()
