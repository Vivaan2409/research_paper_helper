"use client";

import { useState, useEffect } from "react";
import {
  FileText,
  Layout,
  Search,
  Brain,
  ArrowRight,
  Zap,
  Clock,
  Sparkles,
  TrendingUp,
  Image,
  Presentation,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";

export default function Dashboard() {
  const router = useRouter();
  const [sessionCount, setSessionCount] = useState(0);
  const [apiStatus, setApiStatus] = useState("checking");

  useEffect(() => {
    api.listSessions().then((d) => setSessionCount(d.total || 0)).catch(() => {});
    api.health().then(() => setApiStatus("online")).catch(() => setApiStatus("offline"));
  }, []);

  const quickActions = [
    {
      title: "Research Paper",
      desc: "Full IEEE / ACM / Springer paper with citations",
      icon: FileText,
      gradient: "from-indigo-500 to-blue-600",
      mode: "paper",
    },
    {
      title: "Technical Blog",
      desc: "Engaging blog post with research depth",
      icon: Layout,
      gradient: "from-violet-500 to-purple-600",
      mode: "blog",
    },
    {
      title: "Detailed Report",
      desc: "Comprehensive analysis with recommendations",
      icon: Search,
      gradient: "from-emerald-500 to-teal-600",
      mode: "report",
    },
    {
      title: "Presentation",
      desc: "Slide deck with speaker notes",
      icon: Presentation,
      gradient: "from-amber-500 to-orange-600",
      mode: "presentation",
    },
    {
      title: "Mind Map",
      desc: "Visual topic map with branches",
      icon: Brain,
      gradient: "from-pink-500 to-rose-600",
      mode: "mindmap",
    },
  ];

  return (
    <div className="max-w-5xl mx-auto space-y-10 py-4 animate-fade-in">
      {/* Welcome */}
      <section>
        <h1
          style={{
            fontSize: "2.2rem",
            fontWeight: 800,
            letterSpacing: "-0.03em",
            marginBottom: 6,
          }}
        >
          Welcome back, <span className="gradient-text">Researcher</span>
        </h1>
        <p style={{ color: "var(--text-secondary)", fontSize: "1rem" }}>
          What are we exploring today? Choose a format and start generating.
        </p>
      </section>

      {/* Quick Actions */}
      <section className="space-y-5">
        <h3
          style={{
            fontSize: "0.7rem",
            fontWeight: 700,
            color: "var(--text-muted)",
            textTransform: "uppercase",
            letterSpacing: "0.08em",
          }}
        >
          Quick Actions
        </h3>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))",
            gap: 16,
          }}
        >
          {quickActions.map((action, i) => (
            <div
              key={action.title}
              onClick={() => router.push(`/dashboard/new?mode=${action.mode}`)}
              className="card glass-card group cursor-pointer animate-fade-in"
              style={{
                animationDelay: `${(i + 1) * 60}ms`,
                animationFillMode: "backwards",
                padding: "22px",
              }}
            >
              <div className="flex items-start justify-between">
                <div className="space-y-3">
                  <div
                    className={`bg-gradient-to-br ${action.gradient}`}
                    style={{
                      width: 42,
                      height: 42,
                      borderRadius: "var(--radius-md)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      transition: "transform 300ms ease",
                    }}
                  >
                    <action.icon size={20} color="white" />
                  </div>
                  <div>
                    <h4
                      style={{
                        fontSize: "1.05rem",
                        fontWeight: 650,
                        color: "var(--text-primary)",
                        marginBottom: 4,
                      }}
                    >
                      {action.title}
                    </h4>
                    <p
                      style={{
                        color: "var(--text-muted)",
                        fontSize: "0.82rem",
                        lineHeight: 1.5,
                      }}
                    >
                      {action.desc}
                    </p>
                  </div>
                </div>
                <ArrowRight
                  size={18}
                  style={{
                    color: "var(--text-muted)",
                    transition: "all 200ms ease",
                    marginTop: 4,
                  }}
                  className="group-hover:translate-x-1 group-hover:text-[var(--primary-400)]"
                />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Stats */}
      <section
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
          gap: 14,
        }}
      >
        {[
          {
            icon: Zap,
            label: "Engine",
            value: "Llama-3 70B",
            gradient: "from-amber-500 to-orange-500",
          },
          {
            icon: Clock,
            label: "Backend",
            value:
              apiStatus === "online"
                ? "Online"
                : apiStatus === "checking"
                ? "Checking..."
                : "Offline",
            gradient:
              apiStatus === "online"
                ? "from-emerald-500 to-green-500"
                : "from-red-500 to-rose-500",
            pulse: apiStatus === "checking",
          },
          {
            icon: TrendingUp,
            label: "Sessions",
            value: String(sessionCount),
            gradient: "from-violet-500 to-purple-500",
          },
        ].map((stat) => (
          <div
            key={stat.label}
            className="glass-card"
            style={{
              padding: "18px 20px",
              borderRadius: "var(--radius-xl)",
              border: "1px solid var(--border-color)",
              display: "flex",
              alignItems: "center",
              gap: 14,
            }}
          >
            <div
              className={`bg-gradient-to-br ${stat.gradient}`}
              style={{
                width: 38,
                height: 38,
                borderRadius: "var(--radius-md)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
              }}
            >
              <stat.icon size={18} color="white" />
            </div>
            <div>
              <p
                style={{
                  fontSize: "0.65rem",
                  fontWeight: 700,
                  color: "var(--text-muted)",
                  textTransform: "uppercase",
                  letterSpacing: "0.06em",
                }}
              >
                {stat.label}
              </p>
              <p
                style={{
                  fontSize: "1.15rem",
                  fontWeight: 700,
                  color: "var(--text-primary)",
                  display: "flex",
                  alignItems: "center",
                  gap: 6,
                }}
              >
                {stat.pulse && (
                  <span
                    className="animate-pulse"
                    style={{
                      width: 8,
                      height: 8,
                      borderRadius: "50%",
                      background: "var(--warning)",
                      display: "inline-block",
                    }}
                  />
                )}
                {stat.value}
              </p>
            </div>
          </div>
        ))}
      </section>
    </div>
  );
}
