"""Content generation agent - generates blogs, reports, papers, presentations, and mind maps."""

from langchain_groq import ChatGroq
from langchain_core.prompts import ChatPromptTemplate
from langchain_core.output_parsers import StrOutputParser
from typing import Optional

from config import settings

def get_llm():
    """Get the Groq LLM instance."""
    return ChatGroq(
        api_key=settings.GROQ_API_KEY,
        model_name=settings.LLM_MODEL,
        temperature=settings.LLM_TEMPERATURE,
    )


# ─── Template Definitions ───

TEMPLATES = {
    "ieee": {
        "name": "IEEE",
        "structure": """Follow strict IEEE Transactions format:
- Title
- Abstract (Maximum 250 words, no citations)
- Index Terms (Keywords)
- I. Introduction (Background and Motivation)
- II. Related Work (Critical Review)
- III. Methodology & System Model
- IV. Experimental Setup & Implementation
- V. Results & Analysis (Data centric)
- VI. Discussion (Significance of findings)
- VII. Conclusion
- References (IEEE style: [1], [2])"""
    },
    "acm": {
        "name": "ACM",
        "structure": """Follow strict ACM SIGGRAPH/CHI style:
- Precise Title
- Abstract (Technical, objective-focused)
- CCS Concepts (Computer Classification System)
- Keywords
- 1. Introduction (Motivation, Contribution, Roadmap)
- 2. Related Work (Comparative analysis of sources)
- 3. System Architecture / Methodology
- 4. Technical Implementation Details
- 5. Experimental Evaluation & Results
- 6. Discussion (Comparison with state-of-the-art)
- 7. Conclusion & Future Work
- References (Standard ACM format)"""
    },
    "springer": {
        "name": "Springer",
        "structure": """Follow Springer paper format:
- Title
- Abstract
- Keywords
- 1. Introduction
- 2. Background
- 3. Proposed Approach
- 4. Experimental Setup
- 5. Results and Analysis
- 6. Conclusion and Future Work
- References"""
    },
    "elsevier": {
        "name": "Elsevier",
        "structure": """Follow Elsevier paper format:
- Title
- Highlights (3-5 bullet points)
- Abstract
- Keywords
- 1. Introduction
- 2. Materials and Methods
- 3. Results
- 4. Discussion
- 5. Conclusions
- Acknowledgments
- References"""
    },
}

# ─── Mode-Specific Prompts ───

MODE_PROMPTS = {
    "blog": """Write an engaging, informative blog post about this topic.
- Use a conversational but knowledgeable tone
- Include an attention-grabbing introduction
- Use subheadings for readability
- Include relevant examples and analogies
- End with a compelling conclusion
- Target length: 1000-1500 words""",

    "report": """Generate a 'Strategic & Technical Research Report' following strict professional standards (Gartner/McKinsey/Academic hybrid).

REQUIRED STRUCTURE:
1. FRONT MATTER
   - Executive Summary: Standalone summary for senior leadership (Business impact, core findings, actionable recommendations).
   - Abstract: Concise technical summary for subject matter experts (Objectives, methodology, scientific conclusions).
   - Glossary of Terms: Definition of any specialized jargon used.

2. RESEARCH BODY
   - Introduction: Background context, Problem Statement, and Scope (what is and is not covered).
   - Methodology: Deep dive into the tools, data sources, and analytical frameworks used in this research.
   - Results & Findings: Clear presentation of data points and observations extracted from the research.
   - Analysis & Synthesis: Critical interpretation of findings. Identify trends, limitations, and future implications.

3. STRATEGIC CONCLUSIONS
   - Conclusion: Summary of primary takeaways.
   - Actionable Recommendations: Specific, prioritized, and practical steps based on the findings.

4. BACK MATTER
   - References: Formally cited sources.
   - Appendices: Detailed technical data or supplementary information.

STRICT STYLE RULES:
- Use clear, evidence-based language.
- Avoid generic filler.
- Create modular sections so a CEO can read the summary and a PhD can read the methodology.
- Target depth: High-density information.
- Use valid Markdown for all headers and lists.""",

    "paper": """Write a high-impact Academic Research Paper.
- Style: Formal, Objective, Third-person.
- Academic Rigor: Use specialized technical terminology.
- CITATION RULE: You MUST use internal citations. Every time you use a fact from the Research Context, cite it immediately using [N] format (e.g., 'As shown in [1], the latent space resides...').
- Data Integration: Integrate specific data points, figures, or findings from the sources into the text.
- Depth: Do not just summarize; perform a critical synthesis. Compare findings from different sources.
- Target: IEEE/ACM Journal quality.""",

    "presentation": """Create a professional executive presentation deck outline with high-impact speaker notes.
Format each slide as:
## Slide N: [Title]
**Visuals/Layout:** [Description of charts, diagrams, or layout required]
**Key Points:** [Bullet points for the slide - clear and concise]
**Speaker Notes:** [A full script or detailed talking points for the presenter. Be persuasive and authoritative.]

Include:
- Title Slide (Impactful title)
- Executive Summary / Agenda
- 8-12 content slides (Introduction, Data/Analysis, Logic, Conclusions)
- Strategic Recommendations
- Q&A & Contact slide""",

    "mindmap": """Create a hierarchical mind map structure for this topic.
Return it as a structured outline with the following format:

CENTRAL TOPIC: [Main Topic]

BRANCH 1: [Main Branch Name]
  - Sub-topic 1.1: [Description]
  - Sub-topic 1.2: [Description]
    - Detail 1.2.1: [Description]

BRANCH 2: [Main Branch Name]
  - Sub-topic 2.1: [Description]
  - Sub-topic 2.2: [Description]

Include 4-6 main branches with 2-4 sub-topics each.
Make descriptions concise but informative.
CRITICAL: DO NOT insert any image placeholders or visual markers in Mind Map mode. Use text only. """,
}


GENERATION_PROMPT = ChatPromptTemplate.from_messages([
    ("system", """You are a Senior Distinguished Research Scientist and Lead Academic Editor. 
Your goal is to transform research findings into a world-class, professional document that is rigorous, insightful, and perfectly structured.

CORE PRINCIPLES:
1. Deep Synthesis: Do not just list findings. Synthesize them into cohesive arguments and narratives.
2. Academic Rigor: Use precise terminology. Support every claim with context from the provided research.
3. Multi-perspective Analysis: Where applicable, discuss counter-arguments or limitations mentioned in the research.
4. Structural Excellence: Use clear hierarchies, logical flow, and transitionary paragraphs to connect sections.
5. Absolute Precision: If data, names, or specific figures are provided in the research, use them accurately.
6. Image Strategy: 
   - FOR REPORTS & PAPERS: Wherever a chart, diagram, or data visualization would clarify a complex point, insert an explicit marker: `REQUIRED IMAGE: [Detailed description]`.
   - FOR BLOGS: Use markers only for engaging visuals or infographics.
   - FOR MIND MAPS: NEVER use image markers.
   - UPLOADED CONTEXT: If images or specific documents are present in the 'Research Context' (retrieved via OCR), integrate their findings into the narrative ONLY if they are contextually relevant to the current point. Mention them as 'As illustrated in the provided source...' or similar.

{mode_instructions}

{template_instructions}

{constraints}

IMPORTANT: Output the content in clean, professional Markdown. Use bolding and lists strategically to improve readability without sacrificing depth."""),
    ("human", """Subject Topic: {topic}

SYNTHESIZED RESEARCH CONTEXT (The Ground Truth):
{research_summary}

USER'S ADDITIONAL REQUIREMENTS/CONTEXT:
{additional_context}

TASK: Generate the final {mode} now. 
Ensure the level of detail is high and the tone matches a top-tier publication. 
Use the 'Research Context' provided above as your primary source of truth. If specific sources or chunks are quoted, integrate them naturally with citations where appropriate."""),
])


REGENERATION_PROMPT = ChatPromptTemplate.from_messages([
    ("system", """You are an expert content editor. You will improve the previous content
based on user feedback while maintaining the same format and structure.

{mode_instructions}

{template_instructions}"""),
    ("human", """Topic: {topic}

Previous Content (Version {version}):
{previous_content}

User Feedback:
{feedback}

Research Context:
{research_summary}

Please regenerate the content addressing all the user's feedback.
Maintain the same format but improve based on the feedback."""),
])


async def generate_content(
    topic: str,
    research_summary: str,
    mode: str = "report",
    template: Optional[str] = None,
    constraints: Optional[dict] = None,
    additional_context: str = "",
) -> str:
    """
    Generate content based on research findings.
    
    Args:
        topic: Research topic
        research_summary: Summary from research agent
        mode: Content mode (blog, report, paper, presentation, mindmap)
        template: Optional academic template
        constraints: Optional constraints (tone, length, etc.)
        additional_context: Any additional context from user
    
    Returns:
        Generated content string
    """
    llm = get_llm()

    mode_instructions = MODE_PROMPTS.get(mode, MODE_PROMPTS["report"])

    template_instructions = ""
    if template and template in TEMPLATES:
        template_instructions = f"TEMPLATE FORMAT:\n{TEMPLATES[template]['structure']}"

    constraint_text = ""
    if constraints:
        parts = []
        if "tone" in constraints:
            parts.append(f"Tone: {constraints['tone']}")
        if "length" in constraints:
            parts.append(f"Target length: {constraints['length']} words")
        if "language" in constraints:
            parts.append(f"Language style: {constraints['language']}")
        constraint_text = "Additional constraints:\n" + "\n".join(parts)

    chain = GENERATION_PROMPT | llm | StrOutputParser()
    content = await chain.ainvoke({
        "topic": topic,
        "mode": mode,
        "research_summary": research_summary,
        "mode_instructions": mode_instructions,
        "template_instructions": template_instructions,
        "constraints": constraint_text,
        "additional_context": additional_context or "None",
    })

    return content


async def regenerate_content(
    topic: str,
    previous_content: str,
    feedback: str,
    research_summary: str,
    version: int,
    mode: str = "report",
    template: Optional[str] = None,
) -> str:
    """
    Regenerate content based on user feedback (HITL loop).
    
    Args:
        topic: Research topic
        previous_content: The content being refined
        feedback: User's feedback
        research_summary: Original research summary
        version: Current version number
        mode: Content mode
        template: Optional template
    
    Returns:
        Regenerated content string
    """
    llm = get_llm()

    mode_instructions = MODE_PROMPTS.get(mode, MODE_PROMPTS["report"])
    template_instructions = ""
    if template and template in TEMPLATES:
        template_instructions = f"TEMPLATE FORMAT:\n{TEMPLATES[template]['structure']}"

    chain = REGENERATION_PROMPT | llm | StrOutputParser()
    content = await chain.ainvoke({
        "topic": topic,
        "previous_content": previous_content,
        "feedback": feedback,
        "research_summary": research_summary,
        "version": version,
        "mode_instructions": mode_instructions,
        "template_instructions": template_instructions,
    })

    return content
