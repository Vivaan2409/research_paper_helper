=== Researcify_AI_PRD.pdf ===
AI Research Assistant & Document Generator (Researcify
 AI)
 1. Product Overview
Vision
Build an intelligent AI system that automates research, content generation, evaluation, and refinement using
LangGraph, RAG, and HITL.
Problem Statement

Time-consuming research processes

Difficulty in structuring reports

Lack of feedback loops

No unified research + generation tool
Solution

Automated research using RAG

Multi-format generation (blog, report, paper, presentation)

Template support (IEEE, ACM, etc.)

Human-in-the-loop refinement

Evaluation and scoring system

Persistent sessions

Observability via LangSmith
2. Goals & Objectives

Automate research workflow

Improve content quality

Enable iterative refinement
3. Target Users

Students

Researchers

Content creators

Academicians
4. Core Features
Input Module

Topic input

Image upload (OCR)

Document upload (PDF/DOCX)

Custom constraints (tone, length)
Research Engine (RAG)


Embedding-based retrieval

Context injection

Citation generation
Content Generation

Mind maps

Blogs

Reports

Research papers

Presentations
Template System

IEEE

ACM

Springer

Elsevier
HITL Loop

User feedback

Regeneration

Version tracking
Evaluation System

Concept clarity scoring

Structure evaluation

Research depth analysis
5. System Architecture
User Interface → FastAPI → LangGraph → Agents → Databases → LangSmith
6. Tech Stack

Python, FastAPI

LangGraph, LangChain

Vector DB (FAISS/Chroma)

PostgreSQL/MongoDB

Redis

LangSmith
7. MVP Plan

Phase 1: RAG + Report Generator + HITL

Phase 2: Blogs + Mind Maps + Templates

Phase 3: Evaluation + Presentation + Observability
8. Future Scope


PPT export

Graph-based mind maps

Plagiarism checker

Collaboration features


=== Researcify_Design_PRD.pdf ===
Design PRD - AI Research Assistant (Researcify AI)
1. Design Vision
Create a modern, minimal, AI-first interface inspired by clean Wix templates with strong visual
hierarchy and interactivity.
2. Design Principles
1
Minimal and clean UI with whitespace
2
Section-based layout (Hero, Features, CTA)
3
Strong visual hierarchy
4
Interactive-first design
3. User Flow
1
Landing Page
2
Input Topic / Upload Files
3
Select Mode (Blog, Report, Mindmap, PPT)
4
AI Generates Output
5
User Feedback (HITL)
6
Final Output
4. Landing Page Design
Hero Section
Large headline, subtext, and CTA buttons like 'Start Creating'.
Features Section
1
Research using RAG
2
Generate reports
3
Templates
4
Evaluation
5
Mind maps
CTA Section
Encourage user to try product instantly.
5. Dashboard Layout
Three-column layout: Sidebar, Main Workspace, Right Panel.
1
Sidebar: Navigation
2
Main: Input + Output
3
Right: Suggestions + References

6. HITL Interface
1
Accept / Edit / Regenerate options
2
Feedback input box
3
Version tracking (v1, v2, v3)
7. Evaluation Page
1
Upload document
2
Score on clarity, structure, depth
3
Suggestions and improvements
8. Mind Map UI
Interactive graph-based visualization with expandable nodes.
9. Template UI
1
IEEE
2
ACM
3
Springer
4
Elsevier
10. Design System
1
Primary color: Indigo
2
Clean typography
3
Reusable components (cards, buttons, tabs)
11. UX Decisions
1
Avoid clutter
2
Progressive disclosure
3
Show AI reasoning and references
12. Backend Mapping
1
Generate → LangGraph
2
Feedback → HITL
3
References → RAG
4
Save → Persistence
5
Evaluation → Scoring agent


=== Researcify_Tech_Stack.pdf ===
Tech Stack Document - AI Research Assistant
1. Backend Stack
1
Python
2
FastAPI
2. AI Orchestration
1
LangGraph
2
LangChain (optional)
3. LLM Stack
1
Groq API (Llama3 / Mixtral)
2
Ollama (optional backup)
4. RAG Stack
1
Embeddings: BAAI/bge-small-en
2
Vector DB: ChromaDB
5. Database
1
SQLite (MVP)
2
PostgreSQL (future)
6. Frontend
1
Next.js
2
Tailwind CSS
3
ShadCN UI
7. File Handling
1
PyMuPDF (PDF parsing)
2
Tesseract OCR (images)
8. Features Implementation
1
Content generation via LLM
2
Mind maps using React Flow
3
Evaluation via LLM scoring
4
HITL loop via LangGraph
9. Observability
1
LangSmith (optional)

2
Basic logging
10. Deployment
1
Backend: Render / Railway
2
Frontend: Vercel
11. Final Architecture
Frontend → FastAPI → LangGraph → RAG + Agents → SQLite + ChromaDB → Groq


