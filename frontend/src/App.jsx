
import { useEffect, useState } from "react";
import "./App.css";

function App() {
  const [code, setCode] = useState("");
  const [language, setLanguage] = useState("Python");

  const [result, setResult] = useState(null);
  const [summary, setSummary] = useState(null);
  const [copyMessage, setCopyMessage] = useState("");

  const [history, setHistory] = useState([]);

  const [loading, setLoading] = useState(false);
  const [summaryLoading, setSummaryLoading] = useState(false);
  const [historyLoading, setHistoryLoading] = useState(false);

  const [deletingId, setDeletingId] = useState(null);
  const [clearingHistory, setClearingHistory] = useState(false);

  const [error, setError] = useState("");
  const [summaryError, setSummaryError] = useState("");
  const [message, setMessage] = useState("");

  const [totalReviews, setTotalReviews] = useState(0);
  const [totalIssues, setTotalIssues] = useState(0);

  async function loadHistory() {
    setHistoryLoading(true);
    setError("");

    try {
      const response = await fetch(
        "http://127.0.0.1:8000/history"
      );

      if (!response.ok) {
        throw new Error("Could not load history.");
      }

      const data = await response.json();
      const reviews = data.history || [];

      setHistory(reviews);
      setTotalReviews(data.total_reviews ?? reviews.length);

      const issueCount = reviews.reduce(
        (total, item) =>
          total + (item.review_result?.issues_found || 0),
        0
      );

      setTotalIssues(issueCount);
    } catch (err) {
      setError("Could not load review history. Check the backend.");
    } finally {
      setHistoryLoading(false);
    }
  }

  useEffect(() => {
    loadHistory();
  }, []);

  async function reviewCode() {
    if (!code.trim()) {
      setError("Please enter some code first.");
      setResult(null);
      return;
    }

    setLoading(true);
    setError("");
    setMessage("");
    setResult(null);

    try {
      const response = await fetch(
        "http://127.0.0.1:8000/review",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({ code, language })
        }
      );

      if (!response.ok) {
        throw new Error("Code review failed.");
      }

      const data = await response.json();
      setResult(data);

      await loadHistory();
    } catch (err) {
      setError("Could not connect to the backend.");
    } finally {
      setLoading(false);
    }
  }

  async function generateSummary() {
    if (!code.trim()) {
      setSummaryError("Please enter some code first.");
      setSummary(null);
      return;
    }

    setSummaryLoading(true);
    setSummaryError("");
    setSummary(null);
    setCopyMessage("");

    try {
      const response = await fetch(
        "http://127.0.0.1:8000/summary",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({ code, language })
        }
      );

      if (!response.ok) {
        throw new Error("Summary generation failed.");
      }

      const data = await response.json();
      setSummary(data);
    } catch (err) {
      setSummaryError(
        "Could not generate summary. Check the backend."
      );
    } finally {
      setSummaryLoading(false);
    }
  }

  function getSummaryText() {
    if (!summary) return "";

    return [
      "CodePilot Code Summary",
      "",
      `Language: ${summary.language}`,
      `Total Lines: ${summary.total_lines}`,
      `Non-empty Lines: ${summary.non_empty_lines}`,
      `Empty Lines: ${summary.empty_lines}`,
      `Comment Lines: ${summary.comment_lines}`,
      `Total Characters: ${summary.total_characters}`
    ].join("\n");
  }

  async function copySummary() {
    if (!summary) return;

    try {
      await navigator.clipboard.writeText(getSummaryText());
      setCopyMessage("Summary copied successfully!");
    } catch (err) {
      setCopyMessage("Could not copy summary.");
    }
  }

  function downloadSummary() {
    if (!summary) return;

    const file = new Blob([getSummaryText()], {
      type: "text/plain;charset=utf-8"
    });

    const url = URL.createObjectURL(file);
    const link = document.createElement("a");

    link.href = url;
    link.download = "CodePilot-Summary.txt";
    link.click();

    URL.revokeObjectURL(url);
    setCopyMessage("Summary downloaded successfully!");
  }

  async function deleteReview(reviewId) {
    const confirmDelete = window.confirm(
      `Are you sure you want to delete Review #${reviewId}?`
    );

    if (!confirmDelete) return;

    setDeletingId(reviewId);
    setError("");
    setMessage("");

    try {
      const response = await fetch(
        `http://127.0.0.1:8000/history/${reviewId}`,
        { method: "DELETE" }
      );

      const data = await response.json();

      if (!response.ok || data.message === "Review not found") {
        throw new Error("Could not delete review.");
      }

      setMessage(data.message);
      await loadHistory();
    } catch (err) {
      setError("Could not delete this review.");
    } finally {
      setDeletingId(null);
    }
  }

  async function clearAllHistory() {
    if (history.length === 0) {
      setMessage("There is no review history to delete.");
      return;
    }

    const confirmClear = window.confirm(
      "Are you sure you want to delete ALL review history? This cannot be undone."
    );

    if (!confirmClear) return;

    setClearingHistory(true);
    setError("");
    setMessage("");

    try {
      const response = await fetch(
        "http://127.0.0.1:8000/history",
        { method: "DELETE" }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error("Could not clear history.");
      }

      setMessage(
        `${data.message}. Deleted: ${data.deleted_count} reviews.`
      );

      await loadHistory();
    } catch (err) {
      setError("Could not clear review history.");
    } finally {
      setClearingHistory(false);
    }
  }

  return (
    <div className="app-shell">

      {/* Sidebar */}
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">🚀</div>
          <h1>CodePilot</h1>
          <p>AI-Powered Code Review</p>
        </div>

        <nav className="side-nav">
          <a className="nav-link active" href="#dashboard">
            <span>⌂</span> Dashboard
          </a>
          <a className="nav-link" href="#history">
            <span>◷</span> History
          </a>
          <a className="nav-link" href="#summary">
            <span>▤</span> Code Summary
          </a>
          <a className="nav-link" href="#about">
            <span>ⓘ</span> About
          </a>
        </nav>

        <div className="sidebar-promo">
          <div className="promo-rocket">🚀</div>
          <h3>Code Smarter,</h3>
          <h3>Build Better!</h3>
          <p>Let AI help improve your code.</p>
        </div>

        <div className="sidebar-footer">
          © 2026 CodePilot
          <br />
          Built with ❤️ React
        </div>
      </aside>

      {/* Main Dashboard */}
      <main className="main-content" id="dashboard">

        <div className="topbar">
          <span className="topbar-label">WORKSPACE / DASHBOARD</span>
          <div className="profile-circle">CP</div>
        </div>

        <section className="welcome-section">
          <div>
            <p className="eyebrow">YOUR AI CODING ASSISTANT</p>
            <h2>
              Welcome to <span>CodePilot!</span> 🚀
            </h2>
            <p>
              Analyze, review and improve your code with AI.
            </p>
          </div>

          <div className="welcome-symbol">&lt;/&gt;</div>
        </section>

        {/* Statistics */}
        <section className="stats-grid">
          <div className="stat-card reviews-stat">
            <div className="stat-icon">★</div>
            <div>
              <p>Total Reviews</p>
              <h3>{totalReviews}</h3>
              <span>Saved code reviews</span>
            </div>
            <div className="stat-decoration">▥</div>
          </div>

          <div className="stat-card issues-stat">
            <div className="stat-icon">✓</div>
            <div>
              <p>Total Issues Found</p>
              <h3>{totalIssues}</h3>
              <span>Across saved reviews</span>
            </div>
            <div className="stat-decoration">!</div>
          </div>
        </section>

        {/* Main two-column layout */}
        <section className="dashboard-grid">

          <div className="left-column">

            {/* Code Editor */}
            <section className="panel editor-panel">
              <div className="panel-heading">
                <div>
                  <h2><span className="heading-icon">&lt;/&gt;</span> Review Your Code</h2>
                  <p>Paste your code below to find issues and get AI-powered suggestions.</p>
                </div>

                <select
                  className="language-select"
                  value={language}
                  onChange={(event) => {
                    setLanguage(event.target.value);
                    setSummary(null);
                    setResult(null);
                    setCopyMessage("");
                  }}
                >
                  <option value="Python">🐍 Python</option>
                  <option value="JavaScript">🟨 JavaScript</option>
                  <option value="Java">☕ Java</option>
                </select>
              </div>

              <textarea
                className="code-editor"
                value={code}
                onChange={(event) => {
                  setCode(event.target.value);
                  setSummary(null);
                  setSummaryError("");
                  setCopyMessage("");
                }}
                placeholder={"# Write or paste your code here...\n\ndef add(a, b):\n    return a + b\n\nprint(add(5, 3))"}
                spellCheck="false"
              />

              <div className="editor-actions">
                <button
                  className="primary-button"
                  onClick={reviewCode}
                  disabled={loading}
                >
                  {loading ? "◌ Reviewing..." : "⌕ Review Code"}
                </button>

                <button
                  className="purple-button"
                  onClick={generateSummary}
                  disabled={summaryLoading}
                >
                  {summaryLoading ? "◌ Generating..." : "▥ Generate Summary"}
                </button>
              </div>

              {error && <p className="error-message">{error}</p>}
            </section>

            {/* Review Results */}
            {result && (
              <section className="panel findings-panel">
                <div className="panel-title-row">
                  <div>
                    <h2>Code Review Results</h2>
                    <p>{result.message}</p>
                  </div>
                  <span className="result-count">
                    {result.issues_found} issues
                  </span>
                </div>

                <div className="result-overview">
                  <div>
                    <span>Total Lines</span>
                    <strong>{result.total_lines}</strong>
                  </div>
                  <div>
                    <span>Issues Found</span>
                    <strong>{result.issues_found}</strong>
                  </div>
                </div>

                {result.findings?.length === 0 && (
                  <p className="success-message">
                    ✓ No issues found. Great work!
                  </p>
                )}

                {result.findings?.map((finding, index) => (
                  <div className="finding" key={index}>
                    <strong>Line {finding.line}</strong>
                    <p>{finding.issue}</p>
                    <span>Suggestion: {finding.suggestion}</span>
                  </div>
                ))}
              </section>
            )}

            {/* AI Review */}
            {result?.ai_review && (
              <section className="panel ai-panel">
                <div className="ai-heading">
                  <div className="ai-icon">✦</div>
                  <div>
                    <h2>AI-Powered Review</h2>
                    <p>Intelligent feedback and suggestions.</p>
                  </div>
                </div>

                <pre className="ai-review-text">
                  {result.ai_review}
                </pre>
                <p className="ai-note">
                  AI suggestions are advisory. Please verify them against your code.
                </p>
              </section>
            )}
          </div>

          <div className="right-column">

            {/* Code Summary */}
            <section className="panel summary-panel" id="summary">
              <div className="panel-heading">
                <div>
                  <h2>▥ Code Summary</h2>
                  <p>Quick overview of your code.</p>
                </div>
              </div>

              {summary ? (
                <>
                  <div className="summary-grid">
                    <div className="summary-card">
                      <span>▤</span>
                      <p>Total Lines</p>
                      <strong>{summary.total_lines}</strong>
                    </div>

                    <div className="summary-card">
                      <span className="green-text">✓</span>
                      <p>Non-empty Lines</p>
                      <strong>{summary.non_empty_lines}</strong>
                    </div>

                    <div className="summary-card">
                      <span>－</span>
                      <p>Empty Lines</p>
                      <strong>{summary.empty_lines}</strong>
                    </div>

                    <div className="summary-card">
                      <span>▤</span>
                      <p>Comment Lines</p>
                      <strong>{summary.comment_lines}</strong>
                    </div>

                    <div className="summary-card">
                      <span className="purple-text">Aa</span>
                      <p>Total Characters</p>
                      <strong>{summary.total_characters}</strong>
                    </div>
                  </div>

                  <p className="success-message">
                    ✓ {summary.message}
                  </p>

                  <div className="summary-actions">
                    <button className="outline-button" onClick={copySummary}>
                      ▢ Copy Summary
                    </button>
                    <button className="outline-button" onClick={downloadSummary}>
                      ↓ Download (.txt)
                    </button>
                  </div>

                  {copyMessage && (
                    <p className="small-message">{copyMessage}</p>
                  )}
                </>
              ) : (
                <div className="empty-summary">
                  <div>▥</div>
                  <p>Your code summary will appear here.</p>
                  <span>Paste code and select Generate Summary.</span>
                </div>
              )}

              {summaryError && (
                <p className="error-message">{summaryError}</p>
              )}
            </section>

            {/* History */}
            <section className="panel history-panel" id="history">
              <div className="history-heading">
                <div>
                  <h2>◷ Review History</h2>
                  <p>View your past code reviews.</p>
                </div>

                <button
                  className="danger-outline"
                  onClick={clearAllHistory}
                  disabled={
                    clearingHistory ||
                    historyLoading ||
                    history.length === 0
                  }
                >
                  {clearingHistory ? "Clearing..." : "⌫ Clear All"}
                </button>
              </div>

              {message && (
                <p className="success-message">{message}</p>
              )}

              {historyLoading && (
                <p className="small-message">Loading history...</p>
              )}

              {!historyLoading && history.length === 0 && (
                <div className="empty-history">
                  <span>◷</span>
                  <p>No review history yet.</p>
                  <small>Your saved reviews will appear here.</small>
                </div>
              )}

              {history.map((item) => (
                <div className="history-item" key={item.id}>
                  <div className="history-check">✓</div>

                  <div className="history-details">
                    <strong>Review #{item.id}</strong>
                    <span>
                      {item.review_result?.language || "Code review"}
                      {" · "}
                      {item.review_result?.issues_found || 0} issues found
                    </span>
                    <small>
                      {item.created_at
                        ? new Date(item.created_at).toLocaleString()
                        : ""}
                    </small>
                  </div>

                  <button
                    className="delete-button"
                    onClick={() => deleteReview(item.id)}
                    disabled={
                      deletingId === item.id || clearingHistory
                    }
                  >
                    {deletingId === item.id ? "..." : "Delete"}
                  </button>
                </div>
              ))}

              <button
                className="refresh-button"
                onClick={loadHistory}
                disabled={historyLoading}
              >
                ↻ Refresh History
              </button>
            </section>
          </div>
        </section>

        <footer className="main-footer" id="about">
          © 2026 CodePilot · AI-Powered Code Review Platform
        </footer>
      </main>
    </div>
  );
}

export default App;
