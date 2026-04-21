"use client";

import { useState, useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import {
  Plus,
  FileText,
  Trash2,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  LayoutDashboard,
  Compass,
  X,
} from "lucide-react";
import { api } from "@/lib/api";

export default function DashboardLayout({ children }) {
  const router = useRouter();
  const pathname = usePathname();
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const activeSessionId = pathname?.match(/\/session\/([^/]+)/)?.[1] || null;

  useEffect(() => {
    fetchSessions();
  }, [pathname]);

  const fetchSessions = async () => {
    try {
      const data = await api.listSessions();
      setSessions(data.sessions || []);
    } catch (err) {
      console.error("Failed to fetch sessions", err);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteSession = async (id, e) => {
    e.stopPropagation();
    if (confirm("Delete this session and all its data?")) {
      try {
        await api.deleteSession(id);
        setSessions(sessions.filter((s) => s.id !== id));
        if (activeSessionId === id) router.push("/dashboard");
      } catch (err) {
        console.error("Failed to delete session", err);
      }
    }
  };

  const statusDot = (status) => {
    const colors = {
      completed: "bg-emerald-400",
      generating: "bg-amber-400 animate-pulse",
      reviewing: "bg-indigo-400",
      researching: "bg-blue-400 animate-pulse",
    };
    return colors[status] || "bg-gray-500";
  };

  return (
    <div className="flex h-screen overflow-hidden" style={{ background: "var(--bg-primary)" }}>
      {/* ─── Sidebar ─── */}
      <aside
        className="glass-strong flex flex-col h-full z-30 transition-all duration-300 ease-in-out"
        style={{
          width: sidebarOpen ? "260px" : "72px",
          borderRight: "1px solid var(--border-color)",
          flexShrink: 0,
        }}
      >
        {/* Logo */}
        <div
          className="flex items-center gap-2.5 border-b"
          style={{
            padding: sidebarOpen ? "16px 18px" : "16px 12px",
            borderColor: "var(--border-color)",
            justifyContent: sidebarOpen ? "flex-start" : "center",
          }}
        >
          <div
            style={{
              width: 32,
              height: 32,
              borderRadius: "var(--radius-md)",
              background: "linear-gradient(135deg, var(--primary-500), var(--accent-600))",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
              boxShadow: "0 4px 12px rgba(99,102,241,0.3)",
            }}
          >
            <Sparkles size={15} color="white" />
          </div>
          {sidebarOpen && (
            <span
              style={{
                fontWeight: 700,
                fontSize: "1rem",
                color: "var(--text-primary)",
                whiteSpace: "nowrap",
              }}
            >
              Researcify <span className="gradient-text-bright">AI</span>
            </span>
          )}
        </div>

        {/* New Session Button */}
        <div style={{ padding: sidebarOpen ? "14px 14px 8px" : "14px 10px 8px" }}>
          <button
            onClick={() => router.push("/dashboard/new")}
            className="btn-primary w-full flex items-center justify-center gap-2 group"
            style={{
              padding: sidebarOpen ? "11px 0" : "11px 0",
              fontSize: "0.85rem",
              borderRadius: "var(--radius-lg)",
            }}
          >
            <Plus
              size={18}
              className="group-hover:rotate-90 transition-transform duration-300"
            />
            {sidebarOpen && <span>New Session</span>}
          </button>
        </div>

        {/* Navigation */}
        <div style={{ padding: "8px 10px" }}>
          <button
            onClick={() => router.push("/dashboard")}
            className="w-full flex items-center gap-3 rounded-xl transition-all"
            style={{
              padding: sidebarOpen ? "10px 12px" : "10px",
              justifyContent: sidebarOpen ? "flex-start" : "center",
              background: pathname === "/dashboard" ? "var(--bg-hover)" : "transparent",
              color: pathname === "/dashboard" ? "var(--primary-400)" : "var(--text-muted)",
              border: "none",
              cursor: "pointer",
              fontSize: "0.85rem",
              fontWeight: 500,
            }}
          >
            <LayoutDashboard size={18} />
            {sidebarOpen && <span>Dashboard</span>}
          </button>
        </div>

        {/* Sessions List */}
        <nav className="flex-1 overflow-y-auto" style={{ padding: "0 10px" }}>
          <div
            style={{
              padding: sidebarOpen ? "12px 8px 6px" : "12px 0 6px",
              fontSize: "0.65rem",
              fontWeight: 700,
              color: "var(--text-muted)",
              textTransform: "uppercase",
              letterSpacing: "0.08em",
              textAlign: sidebarOpen ? "left" : "center",
            }}
          >
            {sidebarOpen ? "Research Sessions" : "•••"}
          </div>

          {loading ? (
            <div className="space-y-2 px-1">
              {[1, 2, 3].map((i) => (
                <div key={i} className="skeleton" style={{ height: 40, borderRadius: "var(--radius-md)" }} />
              ))}
            </div>
          ) : sessions.length === 0 ? (
            sidebarOpen && (
              <p
                style={{
                  padding: "20px 8px",
                  color: "var(--text-muted)",
                  fontSize: "0.8rem",
                  textAlign: "center",
                  fontStyle: "italic",
                }}
              >
                No sessions yet
              </p>
            )
          ) : (
            <div className="space-y-1">
              {sessions.map((session) => (
                <div
                  key={session.id}
                  onClick={() => router.push(`/dashboard/session/${session.id}`)}
                  className="group flex items-center gap-2.5 rounded-xl cursor-pointer transition-all"
                  style={{
                    padding: sidebarOpen ? "10px 10px" : "10px 0",
                    justifyContent: sidebarOpen ? "flex-start" : "center",
                    background:
                      activeSessionId === session.id
                        ? "rgba(99,102,241,0.1)"
                        : "transparent",
                    border:
                      activeSessionId === session.id
                        ? "1px solid rgba(99,102,241,0.2)"
                        : "1px solid transparent",
                    color:
                      activeSessionId === session.id
                        ? "var(--primary-300)"
                        : "var(--text-secondary)",
                  }}
                >
                  <div className="relative flex-shrink-0">
                    <FileText size={16} />
                    <div
                      className={`absolute -bottom-0.5 -right-0.5 w-2 h-2 rounded-full ${statusDot(session.status)}`}
                    />
                  </div>
                  {sidebarOpen && (
                    <>
                      <span
                        className="flex-1 truncate"
                        style={{ fontSize: "0.82rem", fontWeight: 500 }}
                      >
                        {session.title || "Untitled"}
                      </span>
                      <button
                        onClick={(e) => handleDeleteSession(session.id, e)}
                        className="opacity-0 group-hover:opacity-100 transition-opacity"
                        style={{
                          padding: 4,
                          border: "none",
                          background: "transparent",
                          cursor: "pointer",
                          color: "var(--text-muted)",
                        }}
                      >
                        <Trash2 size={13} />
                      </button>
                    </>
                  )}
                </div>
              ))}
            </div>
          )}
        </nav>

        {/* Sidebar Toggle */}
        <div style={{ padding: "12px", borderTop: "1px solid var(--border-color)" }}>
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="w-full flex items-center justify-center rounded-xl transition-all"
            style={{
              padding: "8px",
              border: "none",
              background: "transparent",
              cursor: "pointer",
              color: "var(--text-muted)",
            }}
          >
            {sidebarOpen ? <ChevronLeft size={18} /> : <ChevronRight size={18} />}
          </button>
        </div>
      </aside>

      {/* ─── Main Content ─── */}
      <main className="flex-1 flex flex-col relative overflow-hidden h-full">
        {/* Top Bar */}
        <header
          className="flex items-center justify-between z-20"
          style={{
            height: "56px",
            padding: "0 24px",
            borderBottom: "1px solid var(--border-color)",
            background: "var(--bg-secondary)",
            flexShrink: 0,
          }}
        >
          <div className="flex items-center gap-3">
            <Compass size={17} style={{ color: "var(--primary-400)" }} />
            <h2
              style={{
                fontWeight: 600,
                color: "var(--text-primary)",
                fontSize: "0.9rem",
              }}
            >
              Workspace
            </h2>
          </div>

          <div className="flex items-center gap-3">
            <div
              className="badge badge-success"
              style={{ fontSize: "0.7rem", padding: "3px 10px" }}
            >
              <span
                className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"
                style={{ display: "inline-block" }}
              />
              AI Ready
            </div>
            <div
              style={{
                width: 30,
                height: 30,
                borderRadius: "var(--radius-full)",
                background: "linear-gradient(135deg, var(--primary-500), var(--accent-500))",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "0.7rem",
                fontWeight: 700,
                color: "white",
              }}
            >
              U
            </div>
          </div>
        </header>

        {/* Content */}
        <div className="flex-1 overflow-y-auto" style={{ padding: "24px" }}>
          {children}
        </div>
      </main>
    </div>
  );
}
