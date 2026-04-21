"use client";

import { useState, useEffect, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  Sparkles, Loader2, ArrowLeft, FileText, Upload, Brain, BarChart3,
  RefreshCw, CheckCircle2, XCircle, Send, History, AlertCircle,
  FileUp, X, Copy, Clock, Image, ChevronRight, Download,
} from "lucide-react";
import { api } from "@/lib/api";
import MarkdownRenderer from "@/components/MarkdownRenderer";
import EvaluationPanel from "@/components/EvaluationPanel";
import MindMapViewer from "@/components/MindMapViewer";
import VersionHistory from "@/components/VersionHistory";

export default function SessionWorkspace() {
  const params = useParams();
  const router = useRouter();
  const sessionId = params.id;
  const imageInputRef = useRef(null);

  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [generating, setGenerating] = useState(false);
  const [currentGeneration, setCurrentGeneration] = useState(null);
  const [generations, setGenerations] = useState([]);
  const [feedback, setFeedback] = useState("");
  const [submittingFeedback, setSubmittingFeedback] = useState(false);
  const [evaluation, setEvaluation] = useState(null);
  const [evaluating, setEvaluating] = useState(false);
  const [documents, setDocuments] = useState([]);
  const [uploadingDoc, setUploadingDoc] = useState(false);
  const [activeTab, setActiveTab] = useState("output");
  const [rightPanelOpen, setRightPanelOpen] = useState(true);
  const [copied, setCopied] = useState(false);
  const [images, setImages] = useState([]);
  const [showImageUpload, setShowImageUpload] = useState(false);

  useEffect(() => {
    if (!sessionId) return;
    loadSession();
    loadDocuments();
    loadGenerations();
  }, [sessionId]);

  const loadSession = async () => {
    try {
      const data = await api.getSession(sessionId);
      setSession(data);
    } catch (err) {
      setError("Failed to load session");
    } finally {
      setLoading(false);
    }
  };

  const loadDocuments = async () => {
    try {
      const data = await api.getDocuments(sessionId);
      setDocuments(data.documents || []);
    } catch (err) {}
  };

  const loadGenerations = async () => {
    try {
      const data = await api.getHistory(sessionId);
      const gens = data.generations || [];
      setGenerations(gens);
      if (gens.length > 0) {
        setCurrentGeneration(gens[gens.length - 1]);
        try {
          const evals = await api.getEvaluations(sessionId);
          if (evals.evaluations?.length > 0) setEvaluation(evals.evaluations[0]);
        } catch (e) {}
      }
    } catch (err) {}
  };

  const handleGenerate = async () => {
    setGenerating(true);
    setError(null);
    setActiveTab("output");
    try {
      const result = await api.generate({
        session_id: sessionId,
        mode: session.mode,
        template: session.template,
      });
      setCurrentGeneration(result);
      setGenerations((prev) => [...prev, result]);
      if (result.metadata_?.evaluation) setEvaluation(result.metadata_.evaluation);
      loadSession();
    } catch (err) {
      setError(err.message || "Generation failed");
    } finally {
      setGenerating(false);
    }
  };

  const handleFeedback = async (action) => {
    if (action === "regenerate" && !feedback.trim()) {
      setError("Please provide feedback for regeneration");
      return;
    }
    setSubmittingFeedback(true);
    setError(null);
    try {
      const result = await api.submitFeedback({
        session_id: sessionId,
        generation_id: currentGeneration.id,
        feedback: feedback || "Accepted",
        action,
      });
      if (action === "regenerate") {
        setCurrentGeneration(result);
        setGenerations((prev) => [...prev, result]);
        setFeedback("");
        if (result.metadata_?.evaluation) setEvaluation(result.metadata_.evaluation);
      } else {
        setCurrentGeneration(result);
        setGenerations((prev) => prev.map((g) => (g.id === result.id ? result : g)));
      }
      loadSession();
    } catch (err) {
      setError(err.message || "Feedback submission failed");
    } finally {
      setSubmittingFeedback(false);
    }
  };

  const handleEvaluate = async () => {
    if (!currentGeneration) return;
    setEvaluating(true);
    try {
      const result = await api.evaluate({ session_id: sessionId, generation_id: currentGeneration.id });
      setEvaluation(result);
      setActiveTab("evaluation");
    } catch (err) {
      setError(err.message || "Evaluation failed");
    } finally {
      setEvaluating(false);
    }
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingDoc(true);
    try {
      await api.uploadDocument(sessionId, file);
      loadDocuments();
    } catch (err) {
      setError("Failed to upload document");
    } finally {
      setUploadingDoc(false);
    }
  };

  const handleImageUpload = (e) => {
    const files = Array.from(e.target.files || []);
    files.forEach((file) => {
      const reader = new FileReader();
      reader.onload = (ev) => {
        setImages((prev) => [...prev, { name: file.name, url: ev.target.result, file }]);
      };
      reader.readAsDataURL(file);
    });
    // Also upload to backend for OCR/RAG
    files.forEach(async (file) => {
      try {
        await api.uploadDocument(sessionId, file);
        loadDocuments();
      } catch (err) {}
    });
    setShowImageUpload(false);
  };

  const handleCopy = () => {
    if (currentGeneration?.content) {
      navigator.clipboard.writeText(currentGeneration.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleDownload = () => {
    if (!currentGeneration?.content) return;
    const blob = new Blob([currentGeneration.content], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${session?.title || "output"}_v${currentGeneration.version}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center space-y-4">
          <div className="relative w-16 h-16 mx-auto">
            <div className="absolute inset-0 rounded-full bg-gradient-to-r from-indigo-500 to-purple-500 animate-spin-slow opacity-40" />
            <div className="absolute inset-1 rounded-full flex items-center justify-center" style={{ background: "var(--bg-primary)" }}>
              <Sparkles size={24} style={{ color: "var(--primary-400)" }} />
            </div>
          </div>
          <p style={{ color: "var(--text-muted)", fontSize: "0.85rem" }}>Loading session...</p>
        </div>
      </div>
    );
  }

  if (!session) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center space-y-4">
          <AlertCircle size={44} style={{ color: "var(--error)", margin: "0 auto" }} />
          <h2 style={{ fontSize: "1.15rem", fontWeight: 700 }}>Session Not Found</h2>
          <button onClick={() => router.push("/dashboard")} className="btn-primary" style={{ padding: "10px 28px", fontSize: "0.85rem" }}>
            Go to Dashboard
          </button>
        </div>
      </div>
    );
  }

  const isMindmap = session.mode === "mindmap";

  return (
    <div className="h-full flex flex-col animate-fade-in" style={{ minHeight: 0 }}>
      {/* ─── Header ─── */}
      <div style={{ flexShrink: 0, paddingBottom: 16, borderBottom: "1px solid var(--border-color)", marginBottom: 16 }}>
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3 min-w-0">
            <button onClick={() => router.push("/dashboard")} style={{ marginTop: 2, padding: 6, borderRadius: "var(--radius-md)", border: "none", background: "transparent", cursor: "pointer", color: "var(--text-muted)" }}>
              <ArrowLeft size={18} />
            </button>
            <div className="min-w-0">
              <h1 style={{ fontSize: "1.2rem", fontWeight: 700, color: "var(--text-primary)" }} className="truncate">
                {session.title || session.topic}
              </h1>
              <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                <span className="badge badge-primary">{session.mode}</span>
                {session.template && <span className="badge badge-purple" style={{ textTransform: "uppercase" }}>{session.template}</span>}
                <span className={`badge ${session.status === "completed" ? "badge-success" : session.status === "generating" ? "badge-warning" : "badge-primary"}`}>
                  <span style={{ width: 5, height: 5, borderRadius: "50%", background: "currentColor", display: "inline-block", animation: session.status === "generating" ? "typing 1s infinite" : "none" }} />
                  {session.status}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-shrink-0">
            {/* Image Upload */}
            <button onClick={() => { setShowImageUpload(!showImageUpload); }} className="btn-ghost" style={{ padding: "8px 12px", fontSize: "0.8rem", display: "flex", alignItems: "center", gap: 6 }}>
              <Image size={15} />
              <span className="hidden sm:inline">Images</span>
            </button>
            {/* Doc Upload */}
            <label className="btn-ghost" style={{ padding: "8px 12px", fontSize: "0.8rem", display: "flex", alignItems: "center", gap: 6, cursor: "pointer" }}>
              <Upload size={15} />
              <span className="hidden sm:inline">Upload</span>
              <input type="file" accept=".pdf,.docx,.doc,.txt,.pptx,.ppt" onChange={handleFileUpload} className="hidden" />
              {uploadingDoc && <Loader2 size={13} className="animate-spin" />}
            </label>
            {currentGeneration && (
              <>
                <button onClick={handleEvaluate} disabled={evaluating} className="btn-ghost" style={{ padding: 8 }} title="Evaluate">
                  {evaluating ? <Loader2 size={15} className="animate-spin" /> : <BarChart3 size={15} />}
                </button>
                <button onClick={handleCopy} className="btn-ghost" style={{ padding: 8 }} title="Copy Markdown">
                  {copied ? <CheckCircle2 size={15} style={{ color: "var(--success)" }} /> : <Copy size={15} />}
                </button>
                {session?.mode === "paper" && (
                  <button 
                    onClick={async () => {
                      try {
                        const res = await api.getLatex(currentGeneration.id);
                        navigator.clipboard.writeText(res.latex_code);
                        alert("LaTeX code copied to clipboard!");
                      } catch (e) {
                        alert("Failed to get LaTeX code");
                      }
                    }} 
                    className="btn-ghost" style={{ padding: "8px 12px", fontSize: "0.75rem", display: "flex", alignItems: "center", gap: 6 }} title="Copy LaTeX"
                  >
                    <FileText size={15} /> LaTeX
                  </button>
                )}
                <button onClick={handleDownload} className="btn-ghost" style={{ padding: 8 }} title="Download">
                  <Download size={15} />
                </button>
              </>
            )}
            {!currentGeneration && !generating && (
              <button onClick={handleGenerate} className="btn-primary" style={{ padding: "9px 20px", fontSize: "0.85rem", display: "flex", alignItems: "center", gap: 7 }}>
                <Sparkles size={15} />
                Generate
              </button>
            )}
          </div>
        </div>

        {/* Image upload panel */}
        {showImageUpload && (
          <div className="glass-card animate-scale-in" style={{ marginTop: 12, padding: 16, borderRadius: "var(--radius-lg)", border: "1px dashed rgba(99,102,241,0.3)" }}>
            <div className="flex items-center justify-between mb-3">
              <h4 style={{ fontSize: "0.85rem", fontWeight: 600, color: "var(--text-primary)", display: "flex", alignItems: "center", gap: 6 }}>
                <Image size={15} style={{ color: "var(--primary-400)" }} /> Add Images to Report
              </h4>
              <button onClick={() => setShowImageUpload(false)} style={{ border: "none", background: "transparent", cursor: "pointer", color: "var(--text-muted)" }}><X size={14} /></button>
            </div>
            <label className="block w-full text-center p-6 rounded-xl cursor-pointer transition-all" style={{ border: "1px dashed var(--border-color)", background: "rgba(99,102,241,0.03)" }}>
              <FileUp size={28} style={{ color: "var(--text-muted)", margin: "0 auto 8px" }} />
              <p style={{ fontSize: "0.85rem", fontWeight: 500, color: "var(--text-secondary)" }}>Click or drag images here</p>
              <p style={{ fontSize: "0.72rem", color: "var(--text-muted)", marginTop: 4 }}>PNG, JPG, GIF — will also be OCR-extracted for RAG</p>
              <input ref={imageInputRef} type="file" multiple accept="image/*" onChange={handleImageUpload} className="hidden" />
            </label>
            {images.length > 0 && (
              <div className="flex gap-3 mt-4 overflow-x-auto pb-2">
                {images.map((img, i) => (
                  <div key={i} className="relative flex-shrink-0 group">
                    <img src={img.url} alt={img.name} style={{ width: 80, height: 80, objectFit: "cover", borderRadius: "var(--radius-md)", border: "1px solid var(--border-color)" }} />
                    <button onClick={() => setImages((prev) => prev.filter((_, j) => j !== i))} className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity" style={{ background: "var(--error)", border: "none", cursor: "pointer" }}>
                      <X size={10} color="white" />
                    </button>
                    <p style={{ fontSize: "0.6rem", color: "var(--text-muted)", textAlign: "center", marginTop: 4, maxWidth: 80 }} className="truncate">{img.name}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* ─── Error ─── */}
      {error && (
        <div className="animate-scale-in" style={{ flexShrink: 0, marginBottom: 12, padding: "10px 14px", borderRadius: "var(--radius-lg)", background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.2)", color: "#fca5a5", display: "flex", alignItems: "center", gap: 8, fontSize: "0.85rem" }}>
          <AlertCircle size={15} /> {error}
          <button onClick={() => setError(null)} style={{ marginLeft: "auto", border: "none", background: "transparent", cursor: "pointer", color: "inherit" }}><X size={13} /></button>
        </div>
      )}

      {/* ─── Tabs ─── */}
      <div className="flex items-center gap-1 mb-4 flex-shrink-0" style={{ padding: 3, borderRadius: "var(--radius-lg)", background: "rgba(148,163,184,0.06)", width: "fit-content" }}>
        {[
          { id: "output", label: "Output", icon: FileText },
          ...(isMindmap ? [{ id: "mindmap", label: "Mind Map", icon: Brain }] : []),
          { id: "evaluation", label: "Scores", icon: BarChart3 },
          { id: "history", label: "History", icon: History },
        ].map((tab) => (
          <button key={tab.id} onClick={() => setActiveTab(tab.id)}
            style={{
              padding: "8px 16px", borderRadius: "var(--radius-md)", fontSize: "0.8rem", fontWeight: 500, display: "flex", alignItems: "center", gap: 6,
              border: "none", cursor: "pointer",
              background: activeTab === tab.id ? "rgba(99,102,241,0.12)" : "transparent",
              color: activeTab === tab.id ? "var(--primary-300)" : "var(--text-muted)",
              transition: "all 150ms ease",
            }}
          >
            <tab.icon size={14} />
            {tab.label}
            {tab.id === "history" && generations.length > 0 && (
              <span style={{ width: 18, height: 18, borderRadius: "50%", background: "rgba(99,102,241,0.15)", color: "var(--primary-300)", fontSize: "0.65rem", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700 }}>
                {generations.length}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* ─── Main Content ─── */}
      <div className="flex-1 flex gap-4 min-h-0">
        {/* Left: Output */}
        <div className="flex-1 flex flex-col min-w-0 min-h-0">
          {/* Generating */}
          {generating && (
            <div className="flex-1 flex items-center justify-center">
              <div className="text-center space-y-6 animate-fade-in">
                <div className="relative w-20 h-20 mx-auto">
                  <div className="absolute inset-0 rounded-full bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 animate-spin-slow opacity-50" />
                  <div className="absolute inset-1.5 rounded-full flex items-center justify-center" style={{ background: "var(--bg-primary)" }}>
                    <Sparkles size={26} className="animate-pulse" style={{ color: "var(--primary-400)" }} />
                  </div>
                </div>
                <div>
                  <h3 style={{ fontSize: "1.1rem", fontWeight: 700, color: "var(--text-primary)" }}>AI is working...</h3>
                  <p style={{ fontSize: "0.85rem", color: "var(--text-muted)", marginTop: 4 }}>Researching → Generating → Evaluating</p>
                </div>
                <div className="flex items-center justify-center gap-4">
                  {["Researching", "Generating", "Evaluating"].map((s, i) => (
                    <div key={s} className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full animate-pulse" style={{ background: "var(--primary-400)", animationDelay: `${i * 400}ms` }} />
                      <span style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>{s}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Empty State */}
          {!generating && !currentGeneration && (
            <div className="flex-1 flex items-center justify-center">
              <div className="text-center space-y-6 max-w-md">
                <div style={{ width: 72, height: 72, margin: "0 auto", borderRadius: "var(--radius-xl)", background: "rgba(99,102,241,0.08)", border: "1px solid rgba(99,102,241,0.15)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <Sparkles size={28} style={{ color: "var(--primary-400)" }} />
                </div>
                <div>
                  <h3 style={{ fontSize: "1.15rem", fontWeight: 700, color: "var(--text-primary)" }}>Ready to Generate</h3>
                  <p style={{ fontSize: "0.88rem", color: "var(--text-secondary)", marginTop: 8, lineHeight: 1.7 }}>
                    Click &quot;Generate&quot; to run the full pipeline: RAG research → content generation → quality evaluation.
                    {documents.length > 0 && ` ${documents.length} document(s) loaded.`}
                    {images.length > 0 && ` ${images.length} image(s) added.`}
                  </p>
                </div>
                <button onClick={handleGenerate} className="btn-primary" style={{ padding: "13px 32px", fontSize: "0.95rem", display: "inline-flex", alignItems: "center", gap: 8, margin: "0 auto" }}>
                  <Sparkles size={17} /> Generate Content
                </button>
              </div>
            </div>
          )}

          {/* Output Tab */}
          {!generating && currentGeneration && activeTab === "output" && (
            <div className="flex-1 overflow-y-auto pr-2 space-y-4 min-h-0">
              <div className="flex items-center gap-3" style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>
                <Clock size={12} /> v{currentGeneration.version}
                {currentGeneration.status === "accepted" && <span className="badge badge-success" style={{ padding: "2px 8px", fontSize: "0.65rem" }}><CheckCircle2 size={10} /> Accepted</span>}
              </div>

              {/* Images Gallery */}
              {images.length > 0 && (
                <div className="glass-card" style={{ padding: 16, borderRadius: "var(--radius-lg)", border: "1px solid var(--border-color)" }}>
                  <h4 style={{ fontSize: "0.75rem", fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 10 }}>Report Images</h4>
                  <div className="flex gap-3 flex-wrap">
                    {images.map((img, i) => (
                      <img key={i} src={img.url} alt={img.name} style={{ width: 120, height: 90, objectFit: "cover", borderRadius: "var(--radius-md)", border: "1px solid var(--border-color)" }} />
                    ))}
                  </div>
                </div>
              )}

              <div className="glass-card" style={{ padding: 28, borderRadius: "var(--radius-xl)", border: "1px solid var(--border-color)" }}>
                <div className="markdown-content">
                  <MarkdownRenderer content={currentGeneration.content} />
                </div>
              </div>

              {/* HITL Panel */}
              {currentGeneration.status !== "accepted" && (
                <div className="glass-card" style={{ padding: 20, borderRadius: "var(--radius-xl)", border: "1px solid rgba(99,102,241,0.15)", background: "rgba(99,102,241,0.04)" }}>
                  <div className="flex items-center gap-2 mb-3">
                    <RefreshCw size={15} style={{ color: "var(--primary-400)" }} />
                    <h4 style={{ fontSize: "0.85rem", fontWeight: 700, color: "var(--primary-300)" }}>Human-in-the-Loop Feedback</h4>
                  </div>
                  <textarea value={feedback} onChange={(e) => setFeedback(e.target.value)}
                    placeholder="Provide feedback... (e.g., 'Add more depth to section 3', 'Make the tone more formal')"
                    rows={3} className="input textarea" style={{ marginBottom: 12, fontSize: "0.85rem" }}
                  />
                  <div className="flex items-center gap-3">
                    <button onClick={() => handleFeedback("accept")} disabled={submittingFeedback} className="flex-1"
                      style={{ padding: "10px", borderRadius: "var(--radius-lg)", border: "none", cursor: "pointer", fontWeight: 600, fontSize: "0.82rem", display: "flex", alignItems: "center", justifyContent: "center", gap: 6, background: "rgba(16,185,129,0.12)", color: "#6ee7b7", opacity: submittingFeedback ? 0.5 : 1 }}>
                      <CheckCircle2 size={15} /> Accept
                    </button>
                    <button onClick={() => handleFeedback("regenerate")} disabled={submittingFeedback || !feedback.trim()} className="btn-primary flex-[2]"
                      style={{ padding: "10px", fontSize: "0.82rem", display: "flex", alignItems: "center", justifyContent: "center", gap: 6, opacity: submittingFeedback || !feedback.trim() ? 0.5 : 1 }}>
                      {submittingFeedback ? <Loader2 size={15} className="animate-spin" /> : <RefreshCw size={15} />}
                      Regenerate
                    </button>
                    <button onClick={() => handleFeedback("reject")} disabled={submittingFeedback}
                      style={{ padding: "10px 14px", borderRadius: "var(--radius-lg)", border: "none", cursor: "pointer", fontWeight: 600, fontSize: "0.82rem", display: "flex", alignItems: "center", justifyContent: "center", gap: 4, background: "rgba(239,68,68,0.1)", color: "#fca5a5", opacity: submittingFeedback ? 0.5 : 1 }}>
                      <XCircle size={15} />
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Mind Map Tab */}
          {!generating && currentGeneration && activeTab === "mindmap" && (
            <div className="flex-1 min-h-0"><MindMapViewer content={currentGeneration.content} topic={session.topic} /></div>
          )}

          {/* Evaluation Tab */}
          {activeTab === "evaluation" && (
            <div className="flex-1 overflow-y-auto pr-2">
              {evaluation ? <EvaluationPanel evaluation={evaluation} /> : (
                <div className="flex items-center justify-center h-full">
                  <div className="text-center space-y-4">
                    <BarChart3 size={36} style={{ color: "var(--text-muted)", margin: "0 auto" }} />
                    <p style={{ color: "var(--text-muted)", fontSize: "0.88rem" }}>{currentGeneration ? "Click evaluate to score" : "Generate content first"}</p>
                    {currentGeneration && (
                      <button onClick={handleEvaluate} disabled={evaluating} className="btn-primary" style={{ padding: "9px 22px", fontSize: "0.85rem" }}>
                        {evaluating ? "Evaluating..." : "Run Evaluation"}
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* History Tab */}
          {activeTab === "history" && (
            <div className="flex-1 overflow-y-auto pr-2">
              <VersionHistory generations={generations} currentId={currentGeneration?.id} onSelect={(gen) => { setCurrentGeneration(gen); setActiveTab("output"); }} />
            </div>
          )}
        </div>

        {/* ─── Right Panel ─── */}
        {rightPanelOpen && (
          <div className="flex-shrink-0 transition-all duration-300" style={{ width: 260 }}>
            <div className="glass-card h-full flex flex-col" style={{ borderRadius: "var(--radius-xl)", border: "1px solid var(--border-color)", overflow: "hidden" }}>
              <div className="flex items-center justify-between" style={{ padding: "14px 16px", borderBottom: "1px solid var(--border-color)" }}>
                <h3 style={{ fontSize: "0.8rem", fontWeight: 700, color: "var(--text-primary)" }}>References</h3>
                <button onClick={() => setRightPanelOpen(false)} style={{ border: "none", background: "transparent", cursor: "pointer", color: "var(--text-muted)" }}><X size={13} /></button>
              </div>

              <div className="flex-1 overflow-y-auto" style={{ padding: 14 }}>
                {/* Documents */}
                <p style={{ fontSize: "0.65rem", fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 8 }}>
                  Documents ({documents.length})
                </p>
                {documents.length === 0 ? (
                  <p style={{ fontSize: "0.78rem", color: "var(--text-muted)", fontStyle: "italic" }}>No docs uploaded</p>
                ) : (
                  <div className="space-y-2 mb-6">
                    {documents.map((doc) => (
                      <div key={doc.id} style={{ padding: "10px 12px", borderRadius: "var(--radius-md)", background: "rgba(148,163,184,0.04)", border: "1px solid var(--border-subtle)" }}>
                        <div className="flex items-center gap-2">
                          <FileText size={13} style={{ color: "var(--primary-400)", flexShrink: 0 }} />
                          <span style={{ fontSize: "0.78rem", fontWeight: 500, color: "var(--text-primary)" }} className="truncate">{doc.filename}</span>
                        </div>
                        <div style={{ fontSize: "0.65rem", color: "var(--text-muted)", marginTop: 3, display: "flex", gap: 8 }}>
                          <span>{doc.file_type.toUpperCase()}</span>
                          <span>{doc.chunk_count} chunks</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Images */}
                {images.length > 0 && (
                  <>
                    <p style={{ fontSize: "0.65rem", fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 8 }}>
                      Images ({images.length})
                    </p>
                    <div className="grid grid-cols-2 gap-2 mb-6">
                      {images.map((img, i) => (
                        <img key={i} src={img.url} alt={img.name} style={{ width: "100%", height: 60, objectFit: "cover", borderRadius: "var(--radius-sm)", border: "1px solid var(--border-color)" }} />
                      ))}
                    </div>
                  </>
                )}

                {/* Quick Scores */}
                {evaluation && (
                  <>
                    <p style={{ fontSize: "0.65rem", fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 8, marginTop: 8 }}>Scores</p>
                    <div className="space-y-2">
                      {[
                        { label: "Clarity", value: evaluation.clarity_score },
                        { label: "Structure", value: evaluation.structure_score },
                        { label: "Depth", value: evaluation.depth_score },
                        { label: "Overall", value: evaluation.overall_score },
                      ].map((s) => (
                        <div key={s.label} className="flex items-center gap-2">
                          <span style={{ fontSize: "0.72rem", color: "var(--text-muted)", width: 52 }}>{s.label}</span>
                          <div className="flex-1" style={{ height: 4, borderRadius: 2, background: "rgba(148,163,184,0.1)", overflow: "hidden" }}>
                            <div style={{ height: "100%", borderRadius: 2, width: `${(s.value / 10) * 100}%`, background: "linear-gradient(90deg, var(--primary-500), var(--accent-500))", transition: "width 0.5s ease" }} />
                          </div>
                          <span style={{ fontSize: "0.72rem", fontWeight: 700, color: "var(--text-primary)", width: 24, textAlign: "right" }}>{s.value?.toFixed?.(1)}</span>
                        </div>
                      ))}
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        )}

        {!rightPanelOpen && (
          <button onClick={() => setRightPanelOpen(true)} className="btn-ghost flex-shrink-0 self-start" style={{ padding: 8 }} title="Show references">
            <ChevronRight size={14} style={{ transform: "rotate(180deg)" }} />
          </button>
        )}
      </div>
    </div>
  );
}
