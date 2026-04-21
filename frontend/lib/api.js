/**
 * API utility for communicating with the Researcify AI backend.
 */

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

async function request(endpoint, options = {}) {
  const url = `${API_BASE}${endpoint}`;
  const config = {
    headers: { "Content-Type": "application/json" },
    ...options,
  };

  // Don't set Content-Type for FormData
  if (config.body instanceof FormData) {
    delete config.headers["Content-Type"];
  }

  const res = await fetch(url, config);
  if (!res.ok) {
    const error = await res.json().catch(() => ({ detail: "Unknown error" }));
    throw new Error(error.detail || `API Error: ${res.status}`);
  }
  return res.json();
}

export const api = {
  // Sessions
  createSession: (data) =>
    request("/api/sessions/", { method: "POST", body: JSON.stringify(data) }),

  listSessions: () => request("/api/sessions/"),

  getSession: (id) => request(`/api/sessions/${id}`),

  deleteSession: (id) => request(`/api/sessions/${id}`, { method: "DELETE" }),

  // Research
  uploadDocument: (sessionId, file) => {
    const formData = new FormData();
    formData.append("file", file);
    return request(`/api/research/upload/${sessionId}`, {
      method: "POST",
      body: formData,
    });
  },

  performResearch: (data) =>
    request("/api/research/search", { method: "POST", body: JSON.stringify(data) }),

  getDocuments: (sessionId) =>
    request(`/api/research/documents/${sessionId}`),

  // Generation
  generate: (data) =>
    request("/api/generate/", { method: "POST", body: JSON.stringify(data) }),

  submitFeedback: (data) =>
    request("/api/generate/feedback", { method: "POST", body: JSON.stringify(data) }),

  getHistory: (sessionId) =>
    request(`/api/generate/history/${sessionId}`),

  getLatex: (id) => request(`/api/generate/latex/${id}`),

  // Evaluation
  evaluate: (data) =>
    request("/api/evaluate/", { method: "POST", body: JSON.stringify(data) }),

  getEvaluations: (sessionId) =>
    request(`/api/evaluate/history/${sessionId}`),

  // Health
  health: () => request("/api/health"),
};
