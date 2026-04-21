"use client";

import { Lightbulb } from "lucide-react";

function ScoreBar({ label, score, gradient }) {
  const pct = (score / 10) * 100;
  const getColor = (s) => {
    if (s >= 8) return "#10b981";
    if (s >= 6) return "#6366f1";
    if (s >= 4) return "#f59e0b";
    return "#ef4444";
  };

  return (
    <div style={{ marginBottom: 18 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 7 }}>
        <span style={{ fontSize: "0.875rem", fontWeight: 600, color: "var(--text-primary)" }}>{label}</span>
        <span style={{ fontSize: "1.1rem", fontWeight: 800, color: getColor(score) }}>{score?.toFixed?.(1) || "—"}/10</span>
      </div>
      <div style={{ width: "100%", height: 8, borderRadius: 999, background: "rgba(148,163,184,0.08)", overflow: "hidden" }}>
        <div style={{ width: `${pct}%`, height: "100%", borderRadius: 999, background: gradient || `linear-gradient(90deg, ${getColor(score)}, var(--primary-400))`, transition: "width 1s cubic-bezier(0.4,0,0.2,1)" }} />
      </div>
    </div>
  );
}

export default function EvaluationPanel({ evaluation }) {
  if (!evaluation) return null;
  const overall = evaluation.overall_score || 0;
  const getGrade = (s) => {
    if (s >= 9) return { grade: "A+", color: "#10b981", label: "Excellent" };
    if (s >= 8) return { grade: "A", color: "#10b981", label: "Very Good" };
    if (s >= 7) return { grade: "B+", color: "#6366f1", label: "Good" };
    if (s >= 6) return { grade: "B", color: "#818cf8", label: "Above Average" };
    if (s >= 5) return { grade: "C", color: "#f59e0b", label: "Average" };
    return { grade: "D", color: "#ef4444", label: "Needs Work" };
  };
  const g = getGrade(overall);

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Overall */}
      <div className="glass-card" style={{ padding: 32, borderRadius: "var(--radius-xl)", border: `1px solid ${g.color}25`, textAlign: "center" }}>
        <div style={{ width: 76, height: 76, borderRadius: "50%", background: `linear-gradient(135deg, ${g.color}, ${g.color}99)`, display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px", boxShadow: `0 8px 28px ${g.color}40` }}>
          <span style={{ fontSize: "1.6rem", fontWeight: 900, color: "white" }}>{g.grade}</span>
        </div>
        <p style={{ fontSize: "0.9rem", fontWeight: 700, color: "var(--text-primary)", marginBottom: 4 }}>{g.label}</p>
        <p style={{ fontSize: "2rem", fontWeight: 900, color: g.color }}>{overall?.toFixed?.(1)} <span style={{ fontSize: "0.9rem", fontWeight: 500, opacity: 0.7 }}>/10</span></p>
      </div>

      {/* Scores */}
      <div className="glass-card" style={{ padding: 22, borderRadius: "var(--radius-xl)", border: "1px solid var(--border-color)" }}>
        <h3 style={{ fontSize: "0.72rem", fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 16 }}>Detailed Scores</h3>
        <ScoreBar label="📝 Clarity" score={evaluation.clarity_score} gradient="linear-gradient(90deg, #3b82f6, #818cf8)" />
        <ScoreBar label="🏗️ Structure" score={evaluation.structure_score} gradient="linear-gradient(90deg, #8b5cf6, #c084fc)" />
        <ScoreBar label="🔬 Depth" score={evaluation.depth_score} gradient="linear-gradient(90deg, #10b981, #6ee7b7)" />
        <ScoreBar label="⭐ Overall" score={overall} gradient={`linear-gradient(90deg, ${g.color}, var(--primary-400))`} />
      </div>

      {/* Suggestions */}
      {evaluation.suggestions?.length > 0 && (
        <div className="glass-card" style={{ padding: 22, borderRadius: "var(--radius-xl)", border: "1px solid var(--border-color)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 14 }}>
            <Lightbulb size={16} style={{ color: "var(--warning)" }} />
            <h3 style={{ fontSize: "0.72rem", fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.06em" }}>Suggestions</h3>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {evaluation.suggestions.map((s, i) => (
              <div key={i} style={{ display: "flex", gap: 10, padding: 12, borderRadius: "var(--radius-md)", background: "rgba(148,163,184,0.04)", border: "1px solid var(--border-subtle)", alignItems: "flex-start" }}>
                <span style={{ width: 20, height: 20, borderRadius: "50%", background: "rgba(99,102,241,0.12)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, fontSize: "0.65rem", fontWeight: 700, color: "var(--primary-300)", marginTop: 1 }}>{i + 1}</span>
                <p style={{ fontSize: "0.82rem", color: "var(--text-secondary)", lineHeight: 1.6 }}>{s}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {evaluation.detailed_feedback && (
        <div className="glass-card" style={{ padding: 22, borderRadius: "var(--radius-xl)", border: "1px solid var(--border-color)" }}>
          <h3 style={{ fontSize: "0.72rem", fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 10 }}>Detailed Feedback</h3>
          <p style={{ fontSize: "0.85rem", color: "var(--text-secondary)", lineHeight: 1.8 }}>{evaluation.detailed_feedback}</p>
        </div>
      )}
    </div>
  );
}
