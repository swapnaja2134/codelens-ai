# CodeLens AI — Intelligent Code Reviewer & Test Generator

CodeLens AI is a full-stack **MERN** developer productivity web application powered by the **Google Gemini API (`@google/genai`)**. It analyzes source code across **JavaScript, Java, Python, and C++** to detect bugs and edge cases, optimize time/space complexity, explain logic step-by-step, and generate runnable unit test suites—complete with persistent **MongoDB** review history.

---

## Key Features

- **4 Specialized AI Diagnostic Modes:**
  - **Bug Review & Fix:** Identifies logic flaws, security risks, and edge cases, outputting corrected, production-ready code first.
  - **Optimize & Big-O:** Refactors code for optimal performance and provides a before-and-after time/space complexity breakdown.
  - **Step-by-Step Explain:** Breaks down control flow, data structures, and potential pitfalls in clear developer-friendly language.
  - **Generate Unit Tests:** Produces runnable unit test suites (**Jest**, **JUnit 5**, **PyTest**, **GoogleTest**) alongside structured test-case summary tables.
- **Multi-Language Support:** Built-in sample snippets and tailored prompts for **JavaScript**, **Java**, **Python**, and **C++**.
- **Persistent Review History:** Saves every code review to **MongoDB** (`GET /ai/history`) with one-click reload into the workspace and individual record deletion (`DELETE /ai/history/:id`).
- **Modern Dark-Mode Split-Pane UI:** Responsive two-column workspace with syntax-styled code blocks, one-click report copy, and slide-over history drawer.

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 19, Vite, Axios, React Markdown, Lucide React, Custom CSS3 |
| **Backend** | Node.js, Express.js (MVC Architecture: Routes, Controllers, Services, Models) |
| **Database** | MongoDB, Mongoose ODM |
| **AI Integration** | Google Gemini API (`@google/genai` — `gemini-3.5-flash-lite` with automatic retry & fallback) |

---

## Project Architecture

```text
codelens-ai/
├── backend/
│   ├── src/
│   │   ├── controllers/
│   │   │   └── ai.controller.js   # Request validation, prompt engineering & history handlers
│   │   ├── models/
│   │   │   └── Review.model.js    # Mongoose schema for persisted code reviews
│   │   ├── routes/
│   │   │   └── ai.routes.js       # REST API endpoints (/ai/get-review, /ai/history)
│   │   └── services/
│   │       └── ai.service.js      # Gemini SDK integration with retry & fallback logic
│   ├── index.js                   # Express server & MongoDB connection setup
│   └── package.json
└── frontend/
    ├── src/
    │   ├── App.jsx                # Split-pane editor, mode selector, Markdown renderer & history drawer
    │   ├── App.css                # Dark-mode theme & responsive layout styling
    │   └── main.jsx
    └── package.json
