import { useState } from "react";

const API_BASE = "http://localhost:8000";

export default function App() {
    const [query, setQuery] = useState("");
    const [results, setResults] = useState(null);
    const [loading, setLoading] = useState(false);
    const [reloading, setReloading] = useState(false);
    const [error, setError] = useState(null);

    async function handleSearch() {
        if (!query.trim() || loading) return;

        setLoading(true);
        setResults(null);
        setError(null);

        try {
            const res = await fetch(`${API_BASE}/search`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ query, top_k: 5 }),
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.detail || "Search failed");
            setResults(data);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }

    async function handleReload() {
        setReloading(true);
        try {
            const res = await fetch(`${API_BASE}/load`, { method: "POST" });
            const data = await res.json();
            if (!res.ok) throw new Error(data.detail || "Reload failed");
            alert(data.message);
        } catch (err) {
            setError(err.message);
        } finally {
            setReloading(false);
        }
    }

    function handleKeyDown(e) {
        if (e.key === "Enter") handleSearch();
    }

    function ScoreBar({ score }) {
        const pct = Math.round(score * 100);
        const color = score >= 0.7 ? "#22c55e" : score >= 0.5 ? "#f59e0b" : "#ef4444";
        return (
            <div style={styles.scoreRow}>
                <div style={styles.barTrack}>
                    <div style={{ ...styles.barFill, width: `${pct}%`, backgroundColor: color }} />
                </div>
                <span style={{ ...styles.scoreLabel, color }}>{pct}% match</span>
            </div>
        );
    }

    function ResultCard({ result, index }) {
        return (
            <div style={styles.card}>
                <div style={styles.cardTop}>
                    <div style={styles.cardLeft}>
                        <span style={styles.index}>#{index + 1}</span>
                        <span style={styles.filename}>{result.filename}</span>
                    </div>
                    <ScoreBar score={result.score} />
                </div>
                <p style={styles.preview}>{result.preview}</p>
            </div>
        );
    }

    return (
        <div style={styles.container}>

            {/* Header */}
            <div style={styles.header}>
                <h1 style={styles.title}>Semantic Search</h1>
                <p style={styles.subtitle}>
                    Search documents by meaning — not keywords. Powered by a local HuggingFace transformer.
                </p>
            </div>

            {/* Search bar */}
            <div style={styles.searchRow}>
                <input
                    style={styles.input}
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder='Try "financial risk" or "how neural networks learn"...'
                />
                <button
                    style={{ ...styles.searchBtn, opacity: !query.trim() || loading ? 0.5 : 1 }}
                    onClick={handleSearch}
                    disabled={!query.trim() || loading}
                >
                    {loading ? "Searching..." : "Search"}
                </button>
                <button style={styles.reloadBtn} onClick={handleReload} disabled={reloading}>
                    {reloading ? "Reloading..." : "↺ Reload Docs"}
                </button>
            </div>

            {/* Error */}
            {error && <div style={styles.error}>{error}</div>}

            {/* Results */}
            {results && (
                <div style={styles.results}>
                    <div style={styles.resultsHeader}>
                        <span style={styles.resultsTitle}>
                            Results for "<b>{results.query}</b>"
                        </span>
                        <span style={styles.resultsCount}>{results.results.length} documents found</span>
                    </div>
                    {results.results.map((result, i) => (
                        <ResultCard key={i} result={result} index={i} />
                    ))}
                </div>
            )}

            {/* Empty state */}
            {results && results.results.length === 0 && (
                <div style={styles.empty}>No relevant documents found. Try a different query.</div>
            )}
        </div>
    );
}

const styles = {
    container: { maxWidth: 800, margin: "0 auto", padding: "32px 16px", fontFamily: "sans-serif" },
    header: { marginBottom: 28 },
    title: { fontSize: 28, fontWeight: 700, margin: 0, color: "#16213e" },
    subtitle: { fontSize: 14, color: "#666", marginTop: 4 },
    searchRow: { display: "flex", gap: 8, marginBottom: 20 },
    input: {
        flex: 1, padding: "10px 14px", fontSize: 14, borderRadius: 6,
        border: "1px solid #cbd5e1", outline: "none", fontFamily: "sans-serif"
    },
    searchBtn: {
        padding: "10px 20px", backgroundColor: "#16213e", color: "#fff",
        border: "none", borderRadius: 6, cursor: "pointer", fontSize: 14, fontWeight: 600
    },
    reloadBtn: {
        padding: "10px 16px", backgroundColor: "#f1f5f9", color: "#333",
        border: "1px solid #cbd5e1", borderRadius: 6, cursor: "pointer", fontSize: 13
    },
    error: {
        backgroundColor: "#fef2f2", color: "#ef4444",
        padding: 12, borderRadius: 6, marginBottom: 16, fontSize: 13
    },
    results: { display: "flex", flexDirection: "column", gap: 12 },
    resultsHeader: {
        display: "flex", justifyContent: "space-between",
        alignItems: "center", marginBottom: 4
    },
    resultsTitle: { fontSize: 14, color: "#444" },
    resultsCount: { fontSize: 12, color: "#94a3b8" },
    card: {
        border: "1px solid #e2e8f0", borderRadius: 8,
        padding: "14px 16px", backgroundColor: "#fafafa"
    },
    cardTop: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 },
    cardLeft: { display: "flex", alignItems: "center", gap: 8 },
    index: { fontSize: 11, fontWeight: 700, color: "#94a3b8" },
    filename: { fontSize: 13, fontWeight: 600, color: "#16213e" },
    scoreRow: { display: "flex", alignItems: "center", gap: 8 },
    barTrack: { width: 100, height: 6, backgroundColor: "#e2e8f0", borderRadius: 3, overflow: "hidden" },
    barFill: { height: "100%", borderRadius: 3, transition: "width 0.3s" },
    scoreLabel: { fontSize: 12, fontWeight: 600, minWidth: 60 },
    preview: { fontSize: 13, color: "#555", margin: 0, lineHeight: 1.6 },
    empty: { textAlign: "center", color: "#94a3b8", fontSize: 14, marginTop: 40 },
};