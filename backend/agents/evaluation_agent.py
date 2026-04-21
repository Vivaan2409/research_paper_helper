"""Evaluation agent - scores and provides feedback on generated or uploaded content."""

from langchain_groq import ChatGroq
from langchain_core.prompts import ChatPromptTemplate
from langchain_core.output_parsers import JsonOutputParser
from typing import Optional
import json

from config import settings


def get_llm():
    """Get the Groq LLM instance."""
    return ChatGroq(
        api_key=settings.GROQ_API_KEY,
        model_name=settings.LLM_MODEL,
        temperature=0.1,  # Lower temperature for more consistent scoring
    )


EVALUATION_PROMPT = ChatPromptTemplate.from_messages([
    ("system", """You are an expert academic content evaluator. Analyze the given content and provide
detailed scoring and feedback.

You must respond with valid JSON in this exact format:
{{
    "clarity_score": <float 0-10>,
    "structure_score": <float 0-10>,
    "depth_score": <float 0-10>,
    "overall_score": <float 0-10>,
    "suggestions": [
        "suggestion 1",
        "suggestion 2",
        "suggestion 3"
    ],
    "detailed_feedback": "A comprehensive paragraph explaining the strengths and weaknesses..."
}}

Scoring criteria:
- **Clarity (0-10):** How clear and understandable is the writing? Are concepts well-explained?
- **Structure (0-10):** Is the content well-organized? Does it follow a logical flow?
- **Depth (0-10):** How thorough is the coverage? Are topics explored in sufficient detail?
- **Overall (0-10):** Weighted average considering all factors.

Be rigorous but fair. Provide actionable suggestions for improvement."""),
    ("human", """Content to evaluate:

{content}

Topic context: {topic}

Content type: {content_type}

Please evaluate this content and respond with the JSON scoring."""),
])


async def evaluate_content(
    content: str,
    topic: str = "General",
    content_type: str = "research paper",
) -> dict:
    """
    Evaluate content and return scores with feedback.
    
    Args:
        content: The content to evaluate
        topic: The topic context for informed evaluation
        content_type: Type of content (blog, report, paper, etc.)
    
    Returns:
        Dict with scores and suggestions
    """
    llm = get_llm()
    
    chain = EVALUATION_PROMPT | llm

    result = await chain.ainvoke({
        "content": content[:8000],  # Limit content length for LLM context
        "topic": topic,
        "content_type": content_type,
    })

    # Parse the JSON response
    try:
        response_text = result.content
        # Try to extract JSON from the response
        if "```json" in response_text:
            json_str = response_text.split("```json")[1].split("```")[0].strip()
        elif "```" in response_text:
            json_str = response_text.split("```")[1].split("```")[0].strip()
        else:
            json_str = response_text.strip()
        
        scores = json.loads(json_str)
    except (json.JSONDecodeError, IndexError):
        # Fallback if JSON parsing fails
        scores = {
            "clarity_score": 5.0,
            "structure_score": 5.0,
            "depth_score": 5.0,
            "overall_score": 5.0,
            "suggestions": ["Unable to parse detailed evaluation. Please try again."],
            "detailed_feedback": response_text if isinstance(response_text, str) else str(result.content),
        }

    # Ensure all expected fields exist
    scores.setdefault("clarity_score", 5.0)
    scores.setdefault("structure_score", 5.0)
    scores.setdefault("depth_score", 5.0)
    scores.setdefault("overall_score", 5.0)
    scores.setdefault("suggestions", [])
    scores.setdefault("detailed_feedback", "Evaluation completed.")

    return scores
