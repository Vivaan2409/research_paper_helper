"use client";

import { FileText, CheckCircle2, XCircle, RefreshCw, Clock, ChevronRight } from "lucide-react";

const statusConfig = {
  generated: { icon: FileText, color: "var(--primary-400)", label: "Generated" },
  accepted: { icon: CheckCircle2, color: "#6ee7b7", label: "Accepted" },
  rejected: { icon: XCircle, color: "#fca5a5", label: "Rejected" },
  regenerating: { icon: RefreshCw, color: "#fbbf24", label: "Regenerating" },
};

export default function VersionHistory({ generations, currentId, onSelect }) {
  if (!generations || generations.length === 0) {
    return (
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: "100%", gap: 16, padding: 40 }}>
        <Clock size={36} style={{ color: "var(--text-muted)" }} />
        <p style={{ color: "var(--text-muted)", textAlign: "center", fontSize: "0.88rem" }}>No history yet. Generate content to start tracking.</p>
      </div>
    );
  }

  return (
    <div style={{ padding: "4px 0" }}>
      <h3 style={{ fontSize: "0.72rem", fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 16 }}>
        Version Timeline ({generations.length})
      </h3>
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {[...generations].reverse().map((gen, i) => {
          const config = statusConfig[gen.status] || statusConfig.generated;
          const isCurrent = gen.id === currentId;
          const StatusIcon = config.icon;

          return (
            <div key={gen.id} onClick={() => onSelect(gen)} className="glass-card animate-fade-in"
              style={{
                display: "flex", gap: 14, padding: 16, borderRadius: "var(--radius-lg)",
                border: isCurrent ? "1px solid rgba(99,102,241,0.3)" : "1px solid var(--border-color)",
                background: isCurrent ? "rgba(99,102,241,0.06)" : "var(--bg-card)",
                cursor: "pointer", transition: "all 200ms ease",
                animationDelay: `${i * 60}ms`, animationFillMode: "backwards",
              }}
            >
              <div style={{ width: 36, height: 36, borderRadius: "50%", background: `${config.color}15`, border: `1.5px solid ${config.color}40`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                <StatusIcon size={16} style={{ color: config.color }} />
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, marginBottom: 4 }}>
                  <span style={{ fontSize: "0.9rem", fontWeight: 700, color: "var(--text-primary)" }}>Version {gen.version}</span>
                  <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                    <span className="badge" style={{ padding: "2px 8px", fontSize: "0.62rem", background: `${config.color}12`, color: config.color, border: `1px solid ${config.color}25` }}>{config.label}</span>
                    {isCurrent && <span className="badge badge-primary" style={{ padding: "2px 8px", fontSize: "0.62rem" }}>Current</span>}
                  </div>
                </div>
                <p style={{ fontSize: "0.75rem", color: "var(--text-muted)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", marginBottom: 4 }}>
                  {gen.content?.substring(0, 100)}...
                </p>
                <div style={{ display: "flex", alignItems: "center", gap: 10, fontSize: "0.68rem", color: "var(--text-muted)" }}>
                  <span style={{ display: "flex", alignItems: "center", gap: 3 }}><Clock size={10} />{gen.created_at ? new Date(gen.created_at).toLocaleString() : "—"}</span>
                  <span style={{ textTransform: "capitalize" }}>{gen.mode}</span>
                </div>
                {gen.feedback && (
                  <div style={{ marginTop: 8, padding: "8px 10px", borderRadius: "var(--radius-sm)", background: "rgba(148,163,184,0.04)", border: "1px solid var(--border-subtle)", fontSize: "0.72rem", color: "var(--text-secondary)", lineHeight: 1.5 }}>
                    💬 {gen.feedback}
                  </div>
                )}
              </div>
              <ChevronRight size={14} style={{ color: "var(--text-muted)", alignSelf: "center", flexShrink: 0 }} />
            </div>
          );
        })}
      </div>
    </div>
  );
}
