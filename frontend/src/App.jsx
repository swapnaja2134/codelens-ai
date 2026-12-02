import { useState, useEffect } from "react";
import axios from "axios";
import Markdown from "react-markdown";
import {
  Code2,
  Sparkles,
  History,
  Trash2,
  Copy,
  Check,
  Loader2,
  Play,
  RotateCcw,
} from "lucide-react";
import "./App.css";

const API_BASE = "http://localhost:3002/ai";

const SAMPLE_SNIPPETS = {
  javascript: `function fetchUserData(users, targetId) {
  for (var i = 0; i <= users.length; i++) {
    if (users[i].id == targetId) {
      return users[i].name.toUpperCase();
    }
  }
}`,
  java: `public class AverageCalculator {
    public static void main(String[] args) {
        int[] nums = {10, 20, 30, 40};
        int sum = 0;
        for (int i = 0; i <= nums.length; i++) {
            sum += nums[i];
        }
        System.out.println("Average: " + (sum / 0));
    }
}`,
  python: `def find_duplicates(items):
    seen = []
    dups = []
    for i in range(len(items)):
        if items[i] in seen:
            dups.append(items[i])
        seen.append(items[i])
    return dups`,
  cpp: `#include <iostream>
using namespace std;

int main() {
    int arr[3] = {1, 2, 3};
    for(int i = 0; i <= 3; i++) {
        cout << arr[i] << endl;
    }
    return 0;
}`,
};

export default function App() {
  const [code, setCode] = useState(SAMPLE_SNIPPETS.javascript);
  const [language, setLanguage] = useState("javascript");
  const [mode, setMode] = useState("review");
  const [response, setResponse] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [history, setHistory] = useState([]);
  const [showHistory, setShowHistory] = useState(false);
  const [copied, setCopied] = useState(false);

  const fetchHistory = async () => {
    try {
      const res = await axios.get(`${API_BASE}/history`);
      setHistory(res.data);
    } catch (err) {
      console.error("Failed to load history:", err);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  const handleLanguageChange = (newLang) => {
    setLanguage(newLang);
    setCode(SAMPLE_SNIPPETS[newLang] || "");
    setResponse("");
    setError("");
  };

  const handleReview = async () => {
    if (!code.trim()) {
      setError("Please enter some code to analyze.");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const res = await axios.post(`${API_BASE}/get-response`, {
        code,
        language,
        mode,
      });
      setResponse(res.data.response);
      fetchHistory();
    } catch (err) {
      setError(
        err.response?.data?.error ||
          "Could not connect to server. Make sure backend is running on port 3002."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteHistory = async (id, e) => {
    e.stopPropagation();
    try {
      await axios.delete(`${API_BASE}/history/${id}`);
      setHistory((prev) => prev.filter((item) => item._id !== id));
    } catch (err) {
      console.error("Failed to delete review:", err);
    }
  };

  const handleLoadFromHistory = (item) => {
    setLanguage(item.language);
    setMode(item.reviewMode || "review");
    setCode(item.originalCode);
    setResponse(item.aiResponse);
    setShowHistory(false);
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(response);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="app-container">

      {/* Top Navbar */}
      <header className="navbar">
        <div className="brand">
          <div className="logo-box">
            <Code2 size={22} />
          </div>
          <div className="brand-text">
            <h1>CodeLens AI</h1>
            <span className="subtitle">Intelligent Code Reviewer & Test Generator</span>
          </div>
          <span className="badge">MERN + Gemini</span>
        </div>

        <div className="nav-actions">
          <button
            className={`btn-secondary ${showHistory ? "active" : ""}`}
            onClick={() => setShowHistory(!showHistory)}
          >
            <History size={16} />
            History ({history.length})
          </button>
        </div>
      </header>

      {/* History Drawer */}
      {showHistory && (
        <div className="history-drawer">
          <div className="history-header">
            <h3>Saved Reviews (MongoDB)</h3>
            <button className="btn-text" onClick={() => setShowHistory(false)}>
              Close
            </button>
          </div>
          {history.length === 0 ? (
            <p className="empty-text">No saved reviews yet. Run your first review!</p>
          ) : (
            <div className="history-list">
              {history.map((item) => (
                <div
                  key={item._id}
                  className="history-card"
                  onClick={() => handleLoadFromHistory(item)}
                >
                  <div className="history-meta">
                    <span className="lang-tag">{item.language}</span>
                    <span className="mode-tag">{item.reviewMode}</span>
                    <span className="date-tag">
                      {new Date(item.createdAt).toLocaleString()}
                    </span>
                    <button
                      className="btn-delete"
                      title="Delete review"
                      onClick={(e) => handleDeleteHistory(item._id, e)}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                  <pre className="history-preview">
                    {item.originalCode.slice(0, 90)}...
                  </pre>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Main Split Workspace */}
      <main className="workspace">
        {/* Left Pane: Code Input */}
        <section className="pane editor-pane">
          <div className="pane-toolbar">
            <div className="controls">
              <select
                value={language}
                onChange={(e) => handleLanguageChange(e.target.value)}
                className="select-input"
              >
                <option value="javascript">JavaScript</option>
                <option value="java">Java</option>
                <option value="python">Python</option>
                <option value="cpp">C++</option>
              </select>

              <select
                value={mode}
                onChange={(e) => setMode(e.target.value)}
                className="select-input"
              >
                <option value="review">Bug Review & Fix</option>
                <option value="optimize">Optimize & Big-O</option>
                <option value="explain">Step-by-Step Explain</option>
                <option value="tests">Generate Unit Tests</option>
              </select>
            </div>

            <div className="controls">
              <button
                className="btn-secondary"
                onClick={() => setCode("")}
                title="Clear editor"
              >
                <RotateCcw size={15} />
                Clear
              </button>
              <button
                className="btn-primary"
                onClick={handleReview}
                disabled={loading}
              >
                {loading ? (
                  <>
                    <Loader2 size={16} className="spin" />
                    Analyzing...
                  </>
                ) : (
                  <>
                    <Play size={16} />
                    Analyze Code
                  </>
                )}
              </button>
            </div>
          </div>

          <textarea
            className="code-textarea"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="Paste your code here for AI review, bug detection, and optimization..."
            spellCheck="false"
          />
        </section>

        {/* Right Pane: AI Output */}
        <section className="pane output-pane">
          <div className="pane-toolbar">
            <div className="output-title">
              <Sparkles size={16} className="sparkle-icon" />
              <span>AI Diagnostic Report</span>
            </div>
            {response && (
              <button className="btn-secondary" onClick={handleCopy}>
                {copied ? <Check size={15} /> : <Copy size={15} />}
                {copied ? "Copied" : "Copy"}
              </button>
            )}
          </div>

          <div className="output-content">
            {error && <div className="error-box">{error}</div>}

            {!error && !response && !loading && (
              <div className="placeholder-box">
                <Sparkles size={32} />
                <p>
                  Select a language and mode, then click{" "}
                  <strong>Analyze Code</strong> to get instant bug fixes and
                  best-practice refactoring.
                </p>
              </div>
            )}

            {loading && (
              <div className="placeholder-box">
                <Loader2 size={32} className="spin" />
                <p>Running Gemini AI analysis & saving to MongoDB...</p>
              </div>
            )}

            {!loading && response && (
              <div className="markdown-body">
                <Markdown>{response}</Markdown>
              </div>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}