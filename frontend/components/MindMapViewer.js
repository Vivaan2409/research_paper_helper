"use client";

import { useState, useCallback, useMemo, useRef } from "react";
import ReactFlow, {
  Background,
  Controls,
  MiniMap,
  useNodesState,
  useEdgesState,
  Panel,
} from "reactflow";
import "reactflow/dist/style.css";
import { ChevronDown, ChevronRight, ZoomIn, ZoomOut, Maximize2, Info, X } from "lucide-react";

/* ─── Color Palette ─── */
const BRANCH_COLORS = [
  { bg: "#eef2ff", border: "#818cf8", text: "#4338ca", glow: "rgba(129,140,248,0.3)" },
  { bg: "#f5f3ff", border: "#a78bfa", text: "#6d28d9", glow: "rgba(167,139,250,0.3)" },
  { bg: "#ecfdf5", border: "#6ee7b7", text: "#065f46", glow: "rgba(110,231,183,0.3)" },
  { bg: "#fff7ed", border: "#fdba74", text: "#9a3412", glow: "rgba(253,186,116,0.3)" },
  { bg: "#fef2f2", border: "#fca5a5", text: "#991b1b", glow: "rgba(252,165,165,0.3)" },
  { bg: "#f0f9ff", border: "#7dd3fc", text: "#075985", glow: "rgba(125,211,252,0.3)" },
  { bg: "#fdf4ff", border: "#e879f9", text: "#86198f", glow: "rgba(232,121,249,0.3)" },
  { bg: "#f0fdf4", border: "#86efac", text: "#166534", glow: "rgba(134,239,172,0.3)" },
];

/* ─── Tree Builder ─── */
function buildTree(content, topic) {
  const lines = (content || "").split("\n").filter((l) => l.trim());
  const root = { id: "central", label: topic || "Central Topic", children: [], depth: 0 };
  let currentBranch = null;
  let currentSub = null;

  for (const line of lines) {
    const trimmed = line.trim();
    if (trimmed.startsWith("CENTRAL TOPIC:")) continue;

    if (trimmed.match(/^BRANCH\s*\d*:/i)) {
      const label = trimmed.replace(/^BRANCH\s*\d*:\s*/i, "").trim();
      currentBranch = { id: `b-${root.children.length}`, label, children: [], depth: 1 };
      root.children.push(currentBranch);
      currentSub = null;
      continue;
    }

    if (trimmed.startsWith("-") && !trimmed.match(/^-\s*Detail/i) && currentBranch) {
      const label = trimmed.replace(/^-\s*(Sub-topic\s*[\d.]*:\s*)?/i, "").trim();
      if (!label) continue;
      currentSub = { id: `s-${currentBranch.id}-${currentBranch.children.length}`, label, children: [], depth: 2 };
      currentBranch.children.push(currentSub);
      continue;
    }

    if ((trimmed.match(/^-\s*Detail/i) || (line.startsWith("    ") && trimmed.startsWith("-"))) && currentSub) {
      const label = trimmed.replace(/^[\s-]*(Detail\s*[\d.]*:\s*)?/i, "").trim();
      if (!label) continue;
      currentSub.children.push({ id: `d-${currentSub.id}-${currentSub.children.length}`, label, depth: 3 });
    }
  }

  // Fallback: split by paragraphs
  if (root.children.length === 0) {
    (content || "").split(/\n\n+/).filter((p) => p.trim()).forEach((p, i) => {
      root.children.push({ id: `auto-${i}`, label: p.split("\n")[0].trim().substring(0, 60), children: [], depth: 1 });
    });
  }

  return root;
}

/* ─── Layout Engine ─── */
function layoutTree(root) {
  const nodes = [];
  const edges = [];
  const centerX = 0;
  const centerY = 0;

  // Central node
  nodes.push({
    id: root.id,
    type: "default",
    position: { x: centerX, y: centerY },
    data: { label: root.label, depth: 0, childCount: root.children.length, isCollapsible: false },
    style: {
      background: "linear-gradient(135deg, #6366f1 0%, #8b5cf6 50%, #a855f7 100%)",
      color: "white",
      fontWeight: 700,
      fontSize: "15px",
      padding: "16px 28px",
      borderRadius: "22px",
      border: "2px solid rgba(255,255,255,0.2)",
      boxShadow: "0 12px 40px rgba(99,102,241,0.45), 0 0 80px rgba(139,92,246,0.15)",
      minWidth: "200px",
      textAlign: "center",
      zIndex: 10,
    },
  });

  const numBranches = root.children.length;
  if (numBranches === 0) return { nodes, edges };

  const R1 = 350;  // Branch radius
  const R2 = 650;  // Sub-topic radius  
  const R3 = 920;  // Detail radius

  root.children.forEach((branch, bIdx) => {
    const angle = (2 * Math.PI / numBranches) * bIdx - Math.PI / 2;
    const bX = centerX + R1 * Math.cos(angle);
    const bY = centerY + R1 * Math.sin(angle);
    const color = BRANCH_COLORS[bIdx % BRANCH_COLORS.length];

    nodes.push({
      id: branch.id,
      position: { x: bX - 90, y: bY - 22 },
      data: {
        label: branch.label,
        depth: 1,
        colorIdx: bIdx,
        childCount: branch.children.length,
        isCollapsible: branch.children.length > 0,
      },
      style: {
        background: color.bg,
        border: `2px solid ${color.border}`,
        borderRadius: "16px",
        padding: "14px 20px",
        fontSize: "13px",
        fontWeight: 600,
        color: color.text,
        minWidth: "170px",
        textAlign: "center",
        boxShadow: `0 6px 20px ${color.glow}`,
        cursor: branch.children.length > 0 ? "pointer" : "default",
        transition: "box-shadow 0.2s ease, transform 0.2s ease",
      },
    });

    edges.push({
      id: `e-root-${branch.id}`,
      source: root.id,
      target: branch.id,
      animated: true,
      style: { stroke: color.border, strokeWidth: 2.5 },
    });

    // Sub-topics
    const numSubs = branch.children.length;
    const spreadAngle = Math.min(Math.PI * 0.6, (numSubs * 0.35));

    branch.children.forEach((sub, sIdx) => {
      const sAngle = angle + (sIdx - (numSubs - 1) / 2) * (spreadAngle / Math.max(numSubs - 1, 1));
      const sX = centerX + R2 * Math.cos(sAngle);
      const sY = centerY + R2 * Math.sin(sAngle);

      nodes.push({
        id: sub.id,
        position: { x: sX - 75, y: sY - 18 },
        data: {
          label: sub.label,
          depth: 2,
          parentBranch: branch.id,
          colorIdx: bIdx,
          childCount: sub.children.length,
          isCollapsible: sub.children.length > 0,
        },
        style: {
          background: "#ffffff",
          border: `1.5px solid ${color.border}`,
          borderRadius: "12px",
          padding: "10px 16px",
          fontSize: "12px",
          fontWeight: 500,
          color: "#334155",
          minWidth: "150px",
          textAlign: "center",
          boxShadow: "0 3px 12px rgba(0,0,0,0.04)",
          cursor: sub.children.length > 0 ? "pointer" : "default",
        },
      });

      edges.push({
        id: `e-${branch.id}-${sub.id}`,
        source: branch.id,
        target: sub.id,
        style: { stroke: color.border, strokeWidth: 1.5 },
      });

      // Details
      const numDets = sub.children.length;
      sub.children.forEach((det, dIdx) => {
        const dAngle = sAngle + (dIdx - (numDets - 1) / 2) * 0.18;
        const dX = centerX + R3 * Math.cos(dAngle);
        const dY = centerY + R3 * Math.sin(dAngle);

        nodes.push({
          id: det.id,
          position: { x: dX - 65, y: dY - 14 },
          data: { label: det.label, depth: 3, parentBranch: branch.id, colorIdx: bIdx },
          style: {
            background: "#f8fafc",
            border: "1px dashed #94a3b8",
            borderRadius: "8px",
            padding: "8px 14px",
            fontSize: "11px",
            color: "#64748b",
            maxWidth: "160px",
            textAlign: "center",
          },
        });

        edges.push({
          id: `e-${sub.id}-${det.id}`,
          source: sub.id,
          target: det.id,
          style: { stroke: "#94a3b8", strokeWidth: 1 },
        });
      });
    });
  });

  return { nodes, edges };
}

/* ─── Interactive Mind Map Component ─── */
export default function MindMapViewer({ content, topic }) {
  const tree = useMemo(() => buildTree(content, topic), [content, topic]);
  const { nodes: allNodes, edges: allEdges } = useMemo(() => layoutTree(tree), [tree]);

  const [nodes, setNodes, onNodesChange] = useNodesState(allNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(allEdges);
  const [collapsedBranches, setCollapsedBranches] = useState(new Set());
  const [selectedNode, setSelectedNode] = useState(null);
  const reactFlowRef = useRef(null);

  // Filter out collapsed children
  const visibleNodes = useMemo(() => {
    if (collapsedBranches.size === 0) return nodes;
    return nodes.filter((n) => {
      const parentBranch = n.data?.parentBranch;
      if (!parentBranch) return true;
      return !collapsedBranches.has(parentBranch);
    });
  }, [nodes, collapsedBranches]);

  const visibleEdges = useMemo(() => {
    const visibleNodeIds = new Set(visibleNodes.map((n) => n.id));
    return edges.filter((e) => visibleNodeIds.has(e.source) && visibleNodeIds.has(e.target));
  }, [edges, visibleNodes]);

  // Toggle collapse
  const onNodeClick = useCallback((event, node) => {
    setSelectedNode(node);

    if (node.data?.isCollapsible && node.data?.depth === 1) {
      setCollapsedBranches((prev) => {
        const next = new Set(prev);
        if (next.has(node.id)) {
          next.delete(node.id);
        } else {
          next.add(node.id);
        }
        return next;
      });
    }
  }, []);

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        minHeight: "600px",
        borderRadius: "var(--radius-xl)",
        border: "1px solid var(--border-color)",
        overflow: "hidden",
        background: "radial-gradient(circle at 50% 50%, #ffffff 0%, #f1f5f9 100%)",
        position: "relative",
      }}
    >
      <ReactFlow
        ref={reactFlowRef}
        nodes={visibleNodes}
        edges={visibleEdges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onNodeClick={onNodeClick}
        fitView
        fitViewOptions={{ padding: 0.25 }}
        minZoom={0.05}
        maxZoom={2}
        nodesDraggable={true}
        nodesConnectable={false}
        elementsSelectable={true}
        panOnScroll={true}
        zoomOnScroll={true}
      >
        <Background color="#cbd5e1" gap={30} size={1} />
        <Controls
          position="top-right"
          style={{
            borderRadius: "12px",
            overflow: "hidden",
            border: "1px solid #e2e8f0",
            boxShadow: "0 4px 12px rgba(0,0,0,0.06)",
            background: "white",
          }}
        />
        <MiniMap
          position="bottom-right"
          style={{ borderRadius: "12px", border: "1px solid #e2e8f0", overflow: "hidden" }}
          maskColor="rgba(99, 102, 241, 0.06)"
          nodeColor={(n) => {
            if (n.id === "central") return "#6366f1";
            if (n.data?.depth === 1) return BRANCH_COLORS[n.data?.colorIdx % BRANCH_COLORS.length]?.border || "#818cf8";
            return "#cbd5e1";
          }}
        />

        {/* Legend Panel */}
        <Panel position="top-left">
          <div style={{
            background: "white",
            borderRadius: "12px",
            padding: "14px 18px",
            boxShadow: "0 4px 15px rgba(0,0,0,0.08)",
            border: "1px solid #e2e8f0",
            fontSize: "0.72rem",
            color: "#64748b",
            maxWidth: 220,
          }}>
            <p style={{ fontWeight: 700, color: "#1e293b", marginBottom: 8, fontSize: "0.78rem" }}>🧠 Interactive Mind Map</p>
            <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
              <span>🖱️ <b>Click</b> a branch to collapse/expand</span>
              <span>✋ <b>Drag</b> nodes to reposition</span>
              <span>🔍 <b>Scroll</b> to zoom in/out</span>
              <span>📌 <b>Click</b> any node for details</span>
            </div>
            {collapsedBranches.size > 0 && (
              <button
                onClick={() => setCollapsedBranches(new Set())}
                style={{
                  marginTop: 10,
                  padding: "6px 14px",
                  borderRadius: "8px",
                  border: "1px solid #e2e8f0",
                  background: "#f8fafc",
                  cursor: "pointer",
                  fontSize: "0.72rem",
                  fontWeight: 600,
                  color: "#6366f1",
                  width: "100%",
                }}
              >
                Expand All ({collapsedBranches.size} collapsed)
              </button>
            )}
          </div>
        </Panel>

        {/* Node Info Panel */}
        {selectedNode && (
          <Panel position="bottom-left">
            <div style={{
              background: "white",
              borderRadius: "12px",
              padding: "14px 18px",
              boxShadow: "0 4px 15px rgba(0,0,0,0.08)",
              border: "1px solid #e2e8f0",
              maxWidth: 280,
              position: "relative",
            }}>
              <button onClick={() => setSelectedNode(null)} style={{ position: "absolute", top: 8, right: 10, border: "none", background: "transparent", cursor: "pointer", color: "#94a3b8" }}>
                <X size={13} />
              </button>
              <p style={{ fontSize: "0.65rem", fontWeight: 700, color: "#94a3b8", textTransform: "uppercase", letterSpacing: "0.06em" }}>
                {selectedNode.data?.depth === 0 ? "Root" : selectedNode.data?.depth === 1 ? "Branch" : selectedNode.data?.depth === 2 ? "Sub-topic" : "Detail"}
              </p>
              <p style={{ fontSize: "0.88rem", fontWeight: 600, color: "#1e293b", marginTop: 4, lineHeight: 1.5 }}>
                {selectedNode.data?.label}
              </p>
              {selectedNode.data?.childCount > 0 && (
                <p style={{ fontSize: "0.72rem", color: "#64748b", marginTop: 6 }}>
                  {collapsedBranches.has(selectedNode.id) ? "▶" : "▼"} {selectedNode.data.childCount} child node(s)
                </p>
              )}
            </div>
          </Panel>
        )}
      </ReactFlow>
    </div>
  );
}
