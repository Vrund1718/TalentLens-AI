import { StatusBadge } from "../components/StatusBadge";

export function App() {
  return (
    <main
      style={{
        maxWidth: "48rem",
        margin: "4rem auto",
        padding: "0 1.5rem",
        fontFamily: "system-ui, -apple-system, sans-serif",
        color: "#0f172a",
      }}
    >
      <StatusBadge label="Phase 0 — Foundation Ready" />
      <h1 style={{ marginTop: "1rem", fontSize: "2rem" }}>TalentLens AI</h1>
      <p style={{ color: "#475569", lineHeight: 1.6 }}>
        AI-Powered Recruitment &amp; Talent Intelligence Platform. No product features are
        implemented yet; this minimal frontend confirms the React + TypeScript + Vite foundation.
      </p>
    </main>
  );
}
