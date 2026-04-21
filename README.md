# 🚀 Researcify AI: Academic Research & Document Intelligence

Researcify AI is a premium, SaaS-level AI assistant designed to automate the technical research and document generation process. It leverages a multi-agent orchestration layer (LangGraph) and a powerful RAG (Retrieval-Augmented Generation) pipeline to transform raw documents into professional, strategic reports.

## ✨ Key Features
- **🤖 Multi-Agent Orchestration**: Powered by LangGraph for stateful, human-in-the-loop (HITL) refinement.
- **📚 Advanced RAG Pipeline**: Deep semantic search across PDF, DOCX, PPTX, and Image-based research sources using ChromaDB.
- **📄 Professional Document Synthesis**: Automatic generation of IEEE, McKinsey, and Gartner-style reports.
- **🖼️ LaTeX Export & Image Strategy**: One-click LaTeX code generation with automated figure placeholders and descriptions.
- **🧠 Interactive Mind Maps**: Visual hierarchical breakdown of research findings using React Flow.
- **⚖️ Automated Quality Evaluation**: A specialized agent that scores content on a 1-10 scale before delivery.

## 🛠️ Technology Stack
- **Frontend**: Next.js 15, Tailwind CSS, Lucide React, React Flow.
- **Backend**: FastAPI, SQLAlchemy, SQLite, LangGraph.
- **AI/LLM**: Groq (Llama-3 70B), LangChain, BGE Embeddings.
- **Database**: ChromaDB (Vector), SQLite (Relational).

## 🚀 Getting Started

### 1. Prerequisites
- Python 3.10+
- Node.js 18+
- [Tesseract OCR](https://github.com/UB-Mannheim/tesseract/wiki) (For image-based RAG)

### 2. Backend Setup
```bash
cd backend
python -m venv venv
.\venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env  # Add your GROQ_API_KEY here
python main.py
```

### 3. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

## 📂 Project Structure
- `/backend/agents`: The "Brain" (Orchestration, Research, Evaluation, Generation).
- `/backend/rag`: Vector store logic and embeddings.
- `/backend/services`: File parsing (PPTX/PDF/OCR) and LaTeX conversion.
- `/frontend/app`: SaaS-grade dashboard and workspace.
- `/frontend/components`: Interactive UI elements (MindMaps, History, etc).

## 🧹 Maintenance
To reset your environment for a new demo, run:
```bash
cd backend
python reset_env.py
```

---
*Built with passion for Research & AI.*
