"use client";

import { useState, useCallback, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  FileText, Layout, Search, Brain, Presentation, Upload, X, Sparkles,
  ArrowLeft, ChevronRight, AlertCircle, CheckCircle2, FileUp, Loader2, Image,
} from "lucide-react";
import { api } from "@/lib/api";

const MODES = [
  { id: "paper", label: "Research Paper", icon: FileText, desc: "Academic paper with citations", gradient: "from-indigo-500 to-blue-600" },
  { id: "blog", label: "Blog Post", icon: Layout, desc: "Engaging technical blog", gradient: "from-violet-500 to-purple-600" },
  { id: "report", label: "Report", icon: Search, desc: "Comprehensive analysis", gradient: "from-emerald-500 to-teal-600" },
  { id: "presentation", label: "Presentation", icon: Presentation, desc: "Slide deck outline", gradient: "from-amber-500 to-orange-600" },
  { id: "mindmap", label: "Mind Map", icon: Brain, desc: "Visual topic map", gradient: "from-pink-500 to-rose-600" },
];

const TEMPLATES = [
  { id: null, label: "None", desc: "Freeform structure" },
  { id: "ieee", label: "IEEE", desc: "Electrical & Electronics" },
  { id: "acm", label: "ACM", desc: "Computing Machinery" },
  { id: "springer", label: "Springer", desc: "Springer Nature" },
  { id: "elsevier", label: "Elsevier", desc: "Elsevier journals" },
];

function NewSessionContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialMode = searchParams.get("mode") || "report";

  const [step, setStep] = useState(1);
  const [topic, setTopic] = useState("");
  const [mode, setMode] = useState(initialMode);
  const [template, setTemplate] = useState(null);
  const [tone, setTone] = useState("");
  const [length, setLength] = useState("");
  const [files, setFiles] = useState([]);
  const [imageFiles, setImageFiles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [uploadProgress, setUploadProgress] = useState({});

  const handleFileDrop = useCallback((e) => {
    e.preventDefault();
    const dropped = Array.from(e.dataTransfer?.files || e.target?.files || []);
    const docs = dropped.filter((f) => {
      const ext = f.name.split(".").pop().toLowerCase();
      return ["pdf", "docx", "doc", "txt", "pptx", "ppt"].includes(ext);
    });
    const imgs = dropped.filter((f) => {
      const ext = f.name.split(".").pop().toLowerCase();
      return ["png", "jpg", "jpeg", "gif", "bmp", "tiff", "webp"].includes(ext);
    });
    if (docs.length) setFiles((prev) => [...prev, ...docs]);
    if (imgs.length) {
      imgs.forEach((file) => {
        const reader = new FileReader();
        reader.onload = (ev) => setImageFiles((prev) => [...prev, { name: file.name, url: ev.target.result, file }]);
        reader.readAsDataURL(file);
      });
    }
  }, []);

  const removeFile = (i) => setFiles((prev) => prev.filter((_, j) => j !== i));
  const removeImage = (i) => setImageFiles((prev) => prev.filter((_, j) => j !== i));

  const handleSubmit = async () => {
    if (!topic.trim()) { setError("Please enter a research topic"); return; }
    setLoading(true);
    setError(null);
    try {
      const constraints = {};
      if (tone) constraints.tone = tone;
      if (length) constraints.length = length;
      const session = await api.createSession({
        topic: topic.trim(), mode, template,
        constraints: Object.keys(constraints).length > 0 ? constraints : null,
      });

      const allFiles = [...files, ...imageFiles.map((i) => i.file)];
      for (let i = 0; i < allFiles.length; i++) {
        setUploadProgress((prev) => ({ ...prev, [i]: "uploading" }));
        try {
          await api.uploadDocument(session.id, allFiles[i]);
          setUploadProgress((prev) => ({ ...prev, [i]: "done" }));
        } catch (err) {
          setUploadProgress((prev) => ({ ...prev, [i]: "error" }));
        }
      }
      router.push(`/dashboard/session/${session.id}`);
    } catch (err) {
      setError(err.message || "Failed to create session");
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto py-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center gap-4 mb-8">
        <button onClick={() => router.push("/dashboard")} style={{ padding: 6, borderRadius: "var(--radius-md)", border: "none", background: "transparent", cursor: "pointer", color: "var(--text-muted)" }}>
          <ArrowLeft size={18} />
        </button>
        <div>
          <h1 style={{ fontSize: "1.5rem", fontWeight: 800, letterSpacing: "-0.02em", color: "var(--text-primary)" }}>New Research Session</h1>
          <p style={{ color: "var(--text-muted)", fontSize: "0.85rem", marginTop: 2 }}>Configure your AI research workflow</p>
        </div>
      </div>

      {/* Steps */}
      <div className="flex items-center gap-3 mb-8">
        {[{ n: 1, l: "Topic & Mode" }, { n: 2, l: "Details & Files" }, { n: 3, l: "Launch" }].map((s, i) => (
          <div key={s.n} className="flex items-center gap-3">
            <div style={{
              width: 32, height: 32, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: "0.8rem", fontWeight: 700, transition: "all 200ms",
              background: step >= s.n ? "linear-gradient(135deg, var(--primary-500), var(--accent-600))" : "rgba(148,163,184,0.08)",
              color: step >= s.n ? "white" : "var(--text-muted)",
              boxShadow: step >= s.n ? "0 4px 12px rgba(99,102,241,0.3)" : "none",
            }}>
              {step > s.n ? <CheckCircle2 size={15} /> : s.n}
            </div>
            <span className="hidden sm:inline" style={{ fontSize: "0.82rem", fontWeight: 500, color: step >= s.n ? "var(--text-primary)" : "var(--text-muted)" }}>{s.l}</span>
            {i < 2 && <div style={{ width: 40, height: 2, borderRadius: 1, background: step > s.n ? "var(--primary-500)" : "rgba(148,163,184,0.1)" }} />}
          </div>
        ))}
      </div>

      {/* Step 1 */}
      {step === 1 && (
        <div className="space-y-7 animate-slide-up">
          <div className="space-y-2">
            <label style={{ fontSize: "0.72rem", fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.06em" }}>Research Topic *</label>
            <textarea value={topic} onChange={(e) => { setTopic(e.target.value); setError(null); }}
              placeholder="e.g., The impact of transformer architectures on NLP..."
              rows={3} className="input textarea" style={{ fontSize: "0.95rem" }} />
          </div>

          <div className="space-y-2">
            <label style={{ fontSize: "0.72rem", fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.06em" }}>Output Format</label>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(160px, 1fr))", gap: 10 }}>
              {MODES.map((m) => (
                <button key={m.id} onClick={() => setMode(m.id)}
                  style={{
                    padding: "14px 12px", borderRadius: "var(--radius-lg)", textAlign: "left", cursor: "pointer",
                    border: mode === m.id ? "1.5px solid var(--primary-500)" : "1px solid var(--border-color)",
                    background: mode === m.id ? "rgba(99,102,241,0.08)" : "var(--bg-card)",
                    transition: "all 200ms",
                  }}>
                  <div className={`bg-gradient-to-br ${m.gradient}`} style={{ width: 30, height: 30, borderRadius: "var(--radius-sm)", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 8 }}>
                    <m.icon size={15} color="white" />
                  </div>
                  <p style={{ fontSize: "0.82rem", fontWeight: 600, color: mode === m.id ? "var(--primary-300)" : "var(--text-primary)" }}>{m.label}</p>
                  <p style={{ fontSize: "0.7rem", color: "var(--text-muted)", marginTop: 2 }}>{m.desc}</p>
                </button>
              ))}
            </div>
          </div>

          {mode === "paper" && (
            <div className="space-y-2 animate-fade-in">
              <label style={{ fontSize: "0.72rem", fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.06em" }}>Academic Template</label>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(140px, 1fr))", gap: 8 }}>
                {TEMPLATES.map((t) => (
                  <button key={t.id || "none"} onClick={() => setTemplate(t.id)}
                    style={{
                      padding: "10px 12px", borderRadius: "var(--radius-md)", textAlign: "left", cursor: "pointer",
                      border: template === t.id ? "1.5px solid var(--primary-500)" : "1px solid var(--border-color)",
                      background: template === t.id ? "rgba(99,102,241,0.08)" : "var(--bg-card)",
                    }}>
                    <p style={{ fontSize: "0.82rem", fontWeight: 600, color: template === t.id ? "var(--primary-300)" : "var(--text-primary)" }}>{t.label}</p>
                    <p style={{ fontSize: "0.68rem", color: "var(--text-muted)", marginTop: 1 }}>{t.desc}</p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {error && <div style={{ padding: "10px 14px", borderRadius: "var(--radius-lg)", background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.2)", color: "#fca5a5", fontSize: "0.85rem", display: "flex", alignItems: "center", gap: 8 }}><AlertCircle size={15} />{error}</div>}

          <button onClick={() => { if (!topic.trim()) { setError("Please enter a topic"); return; } setError(null); setStep(2); }}
            className="btn-primary w-full" style={{ padding: "14px", fontSize: "0.95rem", display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
            Continue <ChevronRight size={18} />
          </button>
        </div>
      )}

      {/* Step 2 */}
      {step === 2 && (
        <div className="space-y-7 animate-slide-up">
          <div className="space-y-3">
            <label style={{ fontSize: "0.72rem", fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.06em" }}>Constraints (Optional)</label>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              <div>
                <label style={{ fontSize: "0.7rem", color: "var(--text-muted)", fontWeight: 500, marginBottom: 4, display: "block" }}>Tone / Style</label>
                <input type="text" value={tone} onChange={(e) => setTone(e.target.value)} placeholder="e.g., formal, technical" className="input" style={{ fontSize: "0.85rem" }} />
              </div>
              <div>
                <label style={{ fontSize: "0.7rem", color: "var(--text-muted)", fontWeight: 500, marginBottom: 4, display: "block" }}>Length (words)</label>
                <input type="text" value={length} onChange={(e) => setLength(e.target.value)} placeholder="e.g., 3000" className="input" style={{ fontSize: "0.85rem" }} />
              </div>
            </div>
          </div>

          {/* Document Upload */}
          <div className="space-y-2">
            <label style={{ fontSize: "0.72rem", fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.06em" }}>Reference Documents</label>
            <div onDragOver={(e) => e.preventDefault()} onDrop={handleFileDrop}
              className="relative glass-card" style={{ padding: "36px 20px", textAlign: "center", borderRadius: "var(--radius-xl)", border: "1px dashed rgba(99,102,241,0.2)", cursor: "pointer" }}>
              <input type="file" multiple accept=".pdf,.docx,.doc,.txt,.pptx,.ppt,.png,.jpg,.jpeg,.gif,.bmp,.tiff,.webp" onChange={handleFileDrop} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" />
              <FileUp size={32} style={{ color: "var(--text-muted)", margin: "0 auto 8px" }} />
              <p style={{ fontSize: "0.88rem", fontWeight: 500, color: "var(--text-secondary)" }}>Drop files or click to browse</p>
              <p style={{ fontSize: "0.72rem", color: "var(--text-muted)", marginTop: 4 }}>PDF, DOCX, TXT, PPTX and images (PNG, JPG) for RAG + OCR</p>
            </div>

            {files.length > 0 && (
              <div className="space-y-2 mt-3">
                {files.map((file, i) => (
                  <div key={i} className="flex items-center gap-3 glass-card" style={{ padding: "10px 12px", borderRadius: "var(--radius-md)", border: "1px solid var(--border-color)" }}>
                    <FileText size={15} style={{ color: "var(--primary-400)", flexShrink: 0 }} />
                    <span className="flex-1 truncate" style={{ fontSize: "0.82rem", fontWeight: 500, color: "var(--text-primary)" }}>{file.name}</span>
                    <span style={{ fontSize: "0.7rem", color: "var(--text-muted)" }}>{(file.size / 1024).toFixed(0)} KB</span>
                    <button onClick={() => removeFile(i)} style={{ border: "none", background: "transparent", cursor: "pointer", color: "var(--text-muted)" }}><X size={13} /></button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Image Upload */}
          <div className="space-y-2">
            <label style={{ fontSize: "0.72rem", fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.06em", display: "flex", alignItems: "center", gap: 6 }}>
              <Image size={13} /> Report Images (Optional)
            </label>
            <div className="flex gap-3 flex-wrap">
              {imageFiles.map((img, i) => (
                <div key={i} className="relative group">
                  <img src={img.url} alt={img.name} style={{ width: 80, height: 80, objectFit: "cover", borderRadius: "var(--radius-md)", border: "1px solid var(--border-color)" }} />
                  <button onClick={() => removeImage(i)} className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity" style={{ background: "var(--error)", border: "none", cursor: "pointer" }}>
                    <X size={10} color="white" />
                  </button>
                </div>
              ))}
              <label className="cursor-pointer flex items-center justify-center" style={{ width: 80, height: 80, borderRadius: "var(--radius-md)", border: "1px dashed var(--border-color)", background: "rgba(148,163,184,0.03)" }}>
                <Image size={20} style={{ color: "var(--text-muted)" }} />
                <input type="file" multiple accept="image/*" onChange={(e) => {
                  Array.from(e.target.files || []).forEach((file) => {
                    const reader = new FileReader();
                    reader.onload = (ev) => setImageFiles((prev) => [...prev, { name: file.name, url: ev.target.result, file }]);
                    reader.readAsDataURL(file);
                  });
                }} className="hidden" />
              </label>
            </div>
          </div>

          <div className="flex gap-3">
            <button onClick={() => setStep(1)} className="btn-ghost flex-1" style={{ padding: "13px", fontSize: "0.9rem", display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}>
              <ArrowLeft size={16} /> Back
            </button>
            <button onClick={() => setStep(3)} className="btn-primary flex-[2]" style={{ padding: "13px", fontSize: "0.9rem", display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}>
              Review & Launch <ChevronRight size={18} />
            </button>
          </div>
        </div>
      )}

      {/* Step 3 */}
      {step === 3 && (
        <div className="space-y-6 animate-slide-up">
          <div className="glass-card" style={{ padding: 28, borderRadius: "var(--radius-xl)", border: "1px solid var(--border-color)" }}>
            <h3 style={{ fontSize: "1.05rem", fontWeight: 700, color: "var(--text-primary)", marginBottom: 16 }}>Session Summary</h3>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
              {[
                { l: "Topic", v: topic },
                { l: "Mode", v: mode },
                ...(template ? [{ l: "Template", v: template.toUpperCase() }] : []),
                ...(tone ? [{ l: "Tone", v: tone }] : []),
                ...(length ? [{ l: "Length", v: `${length} words` }] : []),
                { l: "Documents", v: `${files.length} file(s)` },
                { l: "Images", v: `${imageFiles.length} image(s)` },
              ].map((item) => (
                <div key={item.l}>
                  <p style={{ fontSize: "0.65rem", fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.06em" }}>{item.l}</p>
                  <p style={{ fontSize: "0.88rem", fontWeight: 500, color: "var(--text-primary)", marginTop: 2 }} className="capitalize">{item.v}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Pipeline */}
          <div className="glass-card" style={{ padding: 18, borderRadius: "var(--radius-xl)", border: "1px solid rgba(99,102,241,0.15)", background: "rgba(99,102,241,0.03)" }}>
            <h4 style={{ fontSize: "0.72rem", fontWeight: 700, color: "var(--primary-300)", marginBottom: 10 }}>Pipeline Preview</h4>
            <div className="flex flex-wrap items-center gap-2" style={{ fontSize: "0.72rem" }}>
              {["📄 Upload", "🔍 RAG Research", "✍️ Generate", "📊 Evaluate", "🔄 HITL"].map((s, i) => (
                <span key={i} className="flex items-center gap-1">
                  <span className="badge badge-primary" style={{ padding: "4px 10px", fontSize: "0.7rem" }}>{s}</span>
                  {i < 4 && <ChevronRight size={12} style={{ color: "var(--text-muted)" }} />}
                </span>
              ))}
            </div>
          </div>

          {error && <div style={{ padding: "10px 14px", borderRadius: "var(--radius-lg)", background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.2)", color: "#fca5a5", fontSize: "0.85rem", display: "flex", alignItems: "center", gap: 8 }}><AlertCircle size={15} />{error}</div>}

          <div className="flex gap-3">
            <button onClick={() => setStep(2)} className="btn-ghost flex-1" style={{ padding: "13px", fontSize: "0.9rem", display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}>
              <ArrowLeft size={16} /> Back
            </button>
            <button onClick={handleSubmit} disabled={loading} className="btn-primary flex-[2]"
              style={{ padding: "14px", fontSize: "1rem", display: "flex", alignItems: "center", justifyContent: "center", gap: 8, opacity: loading ? 0.6 : 1 }}>
              {loading ? <><Loader2 size={18} className="animate-spin" /> Creating...</> : <><Sparkles size={18} /> Launch Research</>}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default function NewSessionPage() {
  return (
    <Suspense fallback={<div className="flex items-center justify-center h-64"><Loader2 size={28} className="animate-spin" style={{ color: "var(--primary-400)" }} /></div>}>
      <NewSessionContent />
    </Suspense>
  );
}
