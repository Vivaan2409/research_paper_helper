"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  Search,
  FileText,
  Brain,
  Sparkles,
  ArrowRight,
  BarChart3,
  RefreshCw,
  BookOpen,
  Zap,
  Image,
  ChevronRight,
  Star,
  Shield,
  Clock,
  Layers,
} from "lucide-react";

const features = [
  {
    icon: Search,
    title: "RAG-Powered Research",
    description:
      "Upload PDFs, DOCX and images — AI retrieves deep context using embedding-based vector search.",
    gradient: "from-blue-500 to-indigo-600",
  },
  {
    icon: FileText,
    title: "Multi-Format Generation",
    description:
      "Blogs, research papers, reports, presentations — with IEEE, ACM, Springer & Elsevier templates.",
    gradient: "from-violet-500 to-purple-600",
  },
  {
    icon: Brain,
    title: "Interactive Mind Maps",
    description:
      "Visualize research as interactive, zoomable mind maps with color-coded branches and expandable nodes.",
    gradient: "from-purple-500 to-pink-600",
  },
  {
    icon: RefreshCw,
    title: "Human-in-the-Loop",
    description:
      "Accept, edit, or regenerate with iterative feedback. Every version is tracked and scored.",
    gradient: "from-indigo-500 to-blue-600",
  },
  {
    icon: BarChart3,
    title: "Quality Evaluation",
    description:
      "AI-powered scoring on clarity, structure, and depth with actionable improvement suggestions.",
    gradient: "from-emerald-500 to-teal-600",
  },
  {
    icon: Image,
    title: "Image Support",
    description:
      "Upload reference images with OCR extraction, or add diagrams directly into your generated reports.",
    gradient: "from-amber-500 to-orange-600",
  },
];

const stats = [
  { label: "Output Formats", value: "5+", icon: Layers },
  { label: "Templates", value: "4", icon: FileText },
  { label: "Evaluation Axes", value: "3", icon: BarChart3 },
  { label: "Avg Latency", value: "<5s", icon: Zap },
];

export default function LandingPage() {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);
  if (!mounted) return null;

  return (
    <div style={{ minHeight: "100vh", background: "var(--bg-primary)" }} className="dot-pattern">
      {/* ─── Navigation ─── */}
      <nav
        className="glass-strong"
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          zIndex: 100,
          padding: "14px 40px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <div
            style={{
              width: 34,
              height: 34,
              borderRadius: "var(--radius-md)",
              background: "linear-gradient(135deg, var(--primary-500), var(--accent-600))",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              boxShadow: "0 4px 12px rgba(99,102,241,0.3)",
            }}
          >
            <Sparkles size={18} color="white" />
          </div>
          <span
            style={{
              fontSize: "1.15rem",
              fontWeight: 700,
              color: "var(--text-primary)",
              letterSpacing: "-0.01em",
            }}
          >
            Researcify{" "}
            <span className="gradient-text-bright">AI</span>
          </span>
        </div>
        <div style={{ display: "flex", gap: "10px" }}>
          <button
            onClick={() => router.push("/dashboard")}
            className="btn-ghost"
            style={{ padding: "9px 22px", fontSize: "0.85rem" }}
          >
            Dashboard
          </button>
          <button
            onClick={() => router.push("/dashboard")}
            className="btn-primary"
            style={{
              padding: "9px 24px",
              fontSize: "0.85rem",
              display: "flex",
              alignItems: "center",
              gap: 6,
            }}
          >
            Start Creating
            <ArrowRight size={14} />
          </button>
        </div>
      </nav>

      {/* ─── Hero Section ─── */}
      <section
        className="noise"
        style={{
          position: "relative",
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "120px 40px 80px",
          overflow: "hidden",
        }}
      >
        {/* Animated gradient orbs */}
        <div
          style={{
            position: "absolute",
            top: "10%",
            right: "5%",
            width: 500,
            height: 500,
            borderRadius: "50%",
            background: "radial-gradient(circle, rgba(99,102,241,0.12), transparent 70%)",
            filter: "blur(80px)",
            animation: "float 8s ease-in-out infinite",
          }}
        />
        <div
          style={{
            position: "absolute",
            bottom: "5%",
            left: "0%",
            width: 400,
            height: 400,
            borderRadius: "50%",
            background: "radial-gradient(circle, rgba(168,85,247,0.1), transparent 70%)",
            filter: "blur(80px)",
            animation: "float 10s ease-in-out infinite reverse",
          }}
        />
        <div
          style={{
            position: "absolute",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            width: 600,
            height: 600,
            borderRadius: "50%",
            background: "radial-gradient(circle, rgba(99,102,241,0.05), transparent 70%)",
            filter: "blur(60px)",
          }}
        />

        <div
          className="animate-slide-up"
          style={{
            maxWidth: 820,
            textAlign: "center",
            position: "relative",
            zIndex: 1,
          }}
        >
          {/* Badge */}
          <div
            className="badge badge-primary animate-scale-in"
            style={{ marginBottom: 28, padding: "6px 18px", fontSize: "0.8rem" }}
          >
            <Sparkles size={13} />
            Powered by LangGraph + Groq + RAG
          </div>

          <h1
            style={{
              fontSize: "clamp(2.8rem, 5.5vw, 4.2rem)",
              fontWeight: 900,
              lineHeight: 1.08,
              marginBottom: 22,
              letterSpacing: "-0.03em",
              color: "var(--text-primary)",
            }}
          >
            AI-Powered Research
            <br />
            <span className="gradient-text">Assistant & Generator</span>
          </h1>

          <p
            style={{
              fontSize: "1.15rem",
              color: "var(--text-secondary)",
              maxWidth: 580,
              margin: "0 auto 40px",
              lineHeight: 1.75,
            }}
          >
            From topic to polished document in minutes. Upload sources, research
            with RAG, generate in any format, and refine with human-in-the-loop
            feedback.
          </p>

          <div
            style={{
              display: "flex",
              gap: 14,
              justifyContent: "center",
              flexWrap: "wrap",
            }}
          >
            <button
              onClick={() => router.push("/dashboard")}
              className="btn-primary"
              style={{
                padding: "15px 36px",
                fontSize: "1rem",
                display: "flex",
                alignItems: "center",
                gap: 10,
                boxShadow: "0 6px 20px rgba(99,102,241,0.4)",
              }}
            >
              Start Creating
              <ArrowRight size={18} />
            </button>
            <button
              onClick={() =>
                document
                  .getElementById("features")
                  .scrollIntoView({ behavior: "smooth" })
              }
              className="btn-ghost"
              style={{ padding: "15px 36px", fontSize: "1rem" }}
            >
              Explore Features
            </button>
          </div>

          {/* Stats row */}
          <div
            style={{
              display: "flex",
              justifyContent: "center",
              gap: 40,
              marginTop: 72,
              flexWrap: "wrap",
            }}
          >
            {stats.map((stat) => (
              <div key={stat.label} style={{ textAlign: "center" }}>
                <div
                  className="gradient-text-bright"
                  style={{ fontSize: "2.2rem", fontWeight: 800 }}
                >
                  {stat.value}
                </div>
                <div
                  style={{
                    fontSize: "0.78rem",
                    color: "var(--text-muted)",
                    fontWeight: 500,
                    letterSpacing: "0.03em",
                    textTransform: "uppercase",
                    marginTop: 4,
                  }}
                >
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── Features Section ─── */}
      <section
        id="features"
        style={{ padding: "100px 40px", maxWidth: 1200, margin: "0 auto" }}
      >
        <div style={{ textAlign: "center", marginBottom: 64 }}>
          <h2
            style={{
              fontSize: "2.5rem",
              fontWeight: 800,
              marginBottom: 16,
              letterSpacing: "-0.02em",
            }}
          >
            Everything You Need for
            <br />
            <span className="gradient-text">Research Excellence</span>
          </h2>
          <p
            style={{
              fontSize: "1.05rem",
              color: "var(--text-secondary)",
              maxWidth: 500,
              margin: "0 auto",
            }}
          >
            A complete AI-powered workflow from document ingestion to polished
            output.
          </p>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(340px, 1fr))",
            gap: 20,
          }}
        >
          {features.map((feature, i) => (
            <div
              key={feature.title}
              className="card glass-card animate-fade-in"
              style={{
                cursor: "default",
                animationDelay: `${(i + 1) * 80}ms`,
                animationFillMode: "backwards",
              }}
            >
              <div
                className={`bg-gradient-to-br ${feature.gradient}`}
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: "var(--radius-md)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  marginBottom: 18,
                }}
              >
                <feature.icon size={22} color="white" />
              </div>
              <h3
                style={{
                  fontSize: "1.1rem",
                  fontWeight: 650,
                  marginBottom: 8,
                  color: "var(--text-primary)",
                }}
              >
                {feature.title}
              </h3>
              <p
                style={{
                  fontSize: "0.9rem",
                  color: "var(--text-secondary)",
                  lineHeight: 1.7,
                }}
              >
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* ─── How It Works ─── */}
      <section style={{ padding: "100px 40px" }}>
        <div style={{ maxWidth: 880, margin: "0 auto" }}>
          <div style={{ textAlign: "center", marginBottom: 64 }}>
            <h2
              style={{
                fontSize: "2.5rem",
                fontWeight: 800,
                marginBottom: 16,
              }}
            >
              How <span className="gradient-text">Researcify</span> Works
            </h2>
            <p style={{ fontSize: "1.05rem", color: "var(--text-secondary)" }}>
              From topic to polished output in 4 simple steps
            </p>
          </div>

          {[
            {
              step: "01",
              title: "Input Your Topic & Upload Sources",
              desc: "Enter your research topic and optionally upload PDFs, DOCX files, or images for RAG-powered context.",
              icon: BookOpen,
            },
            {
              step: "02",
              title: "Select Output Format",
              desc: "Choose between blog, report, research paper, presentation, or mind map. Pick an academic template if needed.",
              icon: FileText,
            },
            {
              step: "03",
              title: "AI Generates & Evaluates",
              desc: "LangGraph orchestrates research, content generation, and quality evaluation — all in one pipeline.",
              icon: Sparkles,
            },
            {
              step: "04",
              title: "Review, Refine, Perfect",
              desc: "Use the HITL feedback loop to accept, edit, or regenerate. Each iteration is versioned and scored.",
              icon: RefreshCw,
            },
          ].map((item, i) => (
            <div
              key={item.step}
              className="glass-card animate-fade-in"
              style={{
                display: "flex",
                gap: 28,
                alignItems: "flex-start",
                marginBottom: 16,
                padding: 28,
                borderRadius: "var(--radius-xl)",
                border: "1px solid var(--border-color)",
                transition: "var(--transition-base)",
                animationDelay: `${(i + 1) * 100}ms`,
                animationFillMode: "backwards",
              }}
            >
              <div
                style={{
                  minWidth: 52,
                  height: 52,
                  borderRadius: "var(--radius-lg)",
                  background:
                    "linear-gradient(135deg, var(--primary-500), var(--accent-600))",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "white",
                  fontWeight: 800,
                  fontSize: "1.05rem",
                  boxShadow: "0 4px 14px rgba(99,102,241,0.3)",
                }}
              >
                {item.step}
              </div>
              <div>
                <h3
                  style={{
                    fontSize: "1.15rem",
                    fontWeight: 650,
                    marginBottom: 6,
                    color: "var(--text-primary)",
                  }}
                >
                  {item.title}
                </h3>
                <p
                  style={{
                    color: "var(--text-secondary)",
                    lineHeight: 1.7,
                    fontSize: "0.92rem",
                  }}
                >
                  {item.desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ─── CTA Section ─── */}
      <section style={{ padding: "100px 40px", textAlign: "center" }}>
        <div
          className="noise"
          style={{
            maxWidth: 720,
            margin: "0 auto",
            padding: 64,
            borderRadius: "var(--radius-2xl)",
            background:
              "linear-gradient(135deg, var(--primary-600), var(--primary-800), #5b21b6)",
            color: "white",
            position: "relative",
            overflow: "hidden",
            boxShadow: "0 24px 64px rgba(99,102,241,0.25)",
          }}
        >
          <div
            style={{
              position: "absolute",
              top: "-40%",
              right: "-15%",
              width: 350,
              height: 350,
              borderRadius: "50%",
              background: "rgba(255,255,255,0.06)",
            }}
          />
          <div
            style={{
              position: "absolute",
              bottom: "-25%",
              left: "-8%",
              width: 280,
              height: 280,
              borderRadius: "50%",
              background: "rgba(255,255,255,0.04)",
            }}
          />
          <div style={{ position: "relative", zIndex: 1 }}>
            <h2
              style={{
                fontSize: "2.2rem",
                fontWeight: 800,
                marginBottom: 16,
                letterSpacing: "-0.02em",
              }}
            >
              Ready to Supercharge
              <br />
              Your Research?
            </h2>
            <p
              style={{
                fontSize: "1.05rem",
                opacity: 0.8,
                marginBottom: 36,
                lineHeight: 1.7,
              }}
            >
              Start generating research papers, reports, and blogs with AI in
              minutes — not hours.
            </p>
            <button
              onClick={() => router.push("/dashboard")}
              style={{
                padding: "16px 40px",
                borderRadius: "var(--radius-full)",
                border: "none",
                background: "white",
                color: "var(--primary-700)",
                cursor: "pointer",
                fontSize: "1.05rem",
                fontWeight: 700,
                display: "inline-flex",
                alignItems: "center",
                gap: 8,
                transition: "var(--transition-fast)",
                boxShadow: "0 4px 16px rgba(0,0,0,0.15)",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = "translateY(-2px) scale(1.03)";
                e.currentTarget.style.boxShadow =
                  "0 8px 28px rgba(0,0,0,0.2)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = "translateY(0) scale(1)";
                e.currentTarget.style.boxShadow =
                  "0 4px 16px rgba(0,0,0,0.15)";
              }}
            >
              Try Researcify Now
              <ChevronRight size={20} />
            </button>
          </div>
        </div>
      </section>

      {/* ─── Footer ─── */}
      <footer
        style={{
          padding: "40px",
          borderTop: "1px solid var(--border-color)",
          textAlign: "center",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 8,
            marginBottom: 8,
          }}
        >
          <Sparkles size={14} color="var(--primary-400)" />
          <span style={{ fontWeight: 600, fontSize: "0.9rem" }}>
            Researcify{" "}
            <span style={{ color: "var(--primary-400)" }}>AI</span>
          </span>
        </div>
        <p
          style={{
            fontSize: "0.78rem",
            color: "var(--text-muted)",
            letterSpacing: "0.02em",
          }}
        >
          Built with LangGraph • FastAPI • Next.js • ChromaDB • Groq
        </p>
      </footer>
    </div>
  );
}
