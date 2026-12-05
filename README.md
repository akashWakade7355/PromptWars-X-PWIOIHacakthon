# LearnMate AI — The AI Learning Companion

**Teach, Don't Tell.**

![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=000000)
![Vite](https://img.shields.io/badge/Vite-6-646CFF?style=flat-square&logo=vite&logoColor=ffffff)
![Node.js](https://img.shields.io/badge/Node.js-20%2B-339933?style=flat-square&logo=node.js&logoColor=ffffff)
![Express](https://img.shields.io/badge/Express-4-000000?style=flat-square&logo=express&logoColor=ffffff)
![Gemini AI](https://img.shields.io/badge/Google%20Gemini-%40google%2Fgenai-4285F4?style=flat-square&logo=google&logoColor=ffffff)
![JavaScript](https://img.shields.io/badge/JavaScript-ES%20Modules-F7DF1E?style=flat-square&logo=javascript&logoColor=000000)

LearnMate AI is an interactive Socratic tutoring platform built for the PromptWars hackathon. Instead of immediately handing learners the final answer, it evaluates their step-by-step Binary Search reasoning, provides structured progressive hints, and assesses conceptual understanding within a controlled three-turn session.

---

## Table of Contents

- [Project Overview](#project-overview)
- [Key Features](#key-features)
- [Learning Workflow](#learning-workflow)
- [Technology Stack](#technology-stack)
- [Architecture](#architecture)
- [Project Structure](#project-structure)
- [Installation and Local Setup](#installation-and-local-setup)
- [Environment Variables](#environment-variables)
- [API Documentation](#api-documentation)
- [Security and Reliability](#security-and-reliability)
- [Testing](#testing)
- [Deployment](#deployment)
- [Limitations and Future Improvements](#limitations-and-future-improvements)
- [Contribution and License](#contribution-and-license)

---

## Project Overview

### The Problem
Traditional AI chatbots often act as answer machines: when a student asks how to solve a Data Structures & Algorithms problem, the model immediately outputs the complete solution. Learners copy the answer without practicing the underlying reasoning or identifying where their mental model broke down.

### The LearnMate AI Approach: *Teach, Don't Tell.*
LearnMate AI flips that dynamic by pairing a focused concept reference and practice problem with a Socratic AI tutor whose behavior is enforced by deterministic backend state:
- Learners must explain their own step-by-step Binary Search trace first.
- The backend evaluates the explanation via Google Gemini using a strict structured JSON schema.
- Application-level rules—not just prompt instructions—govern turn limits, hint progression, clarification questions, solution reveal, and final understanding assessment.

---

## Key Features

- **Interactive Binary Search Tutoring:** Dedicated Concept Card and Practice Problem panel alongside a real-time AI Tutor chat interface.
- **Structured AI Evaluation:** Evaluates learner explanations into `correct`, `incorrect`, `partial`, `insufficient_information`, or `off_topic`, identifying missing concepts and misconceptions.
- **Three-Turn Learning Flow:** Enforces a strict maximum of **3 learner turns** per run on the backend.
- **Progressive Hints (Max 2):** Delivers at most **2 progressive hints** (`Hint 1` on general index/midpoint strategy, `Hint 2` on the first iteration's midpoint and boundary update) without repeating or revealing the full trace prematurely.
- **Neutral Clarification (Max 1):** On Turn 1, if essential steps are missing (`insufficient_information`), asks **1 neutral clarification question** without consuming a hint or giving away clues.
- **Off-Topic, Empty & Prompt-Injection Handling:** Empty, off-topic, and prompt-injection messages consume a turn, do not consume hints or clarifications, never reveal system instructions, and redirect the learner back to the Binary Search problem.
- **Explicit Show Solution:** Lets learners reveal the complete worked trace at any point before completion, immediately finishing the run.
- **Understanding Assessment Labels:** Assigns a structured summary at session completion:
  - `Demonstrated Understanding` — solved correctly without hints (neutral clarification does not penalize).
  - `Developing` — solved correctly after receiving one or more hints.
  - `Getting Started` — complete worked solution was required (via Turn 3 or Show Solution).
- **Session Isolation & Concurrency Protection:** Uses `crypto.randomUUID()` per-session state in an in-memory `Map` with a synchronous `isProcessing` lock (`HTTP 409`) to prevent race conditions.
- **Resilient Error Handling & Retry UX:** Gemini quota (`429`), service (`503`), and network errors do not consume turns, hints, or clarifications; the frontend preserves the learner's typed message and offers a clean `Retry` button without duplicating chat entries.

---

## Learning Workflow

1. **Start a New Session:** Loading the app calls `POST /api/tutor/session/start`, initializing a fresh session (`0/3` turns, `0/2` hints) and displaying the tutor's greeting.
2. **Review the Concept & Problem:** The learner reads the Binary Search Concept Card and inspects the Practice Problem:
   - **Array:** `[3, 8, 12, 17, 23, 31, 38, 42, 56]`
   - **Target:** `31`
   - **Expected index:** `5` (discovered by the learner—not revealed in the initial UI)
3. **Submit an Explanation:** The learner explains the initial `low`/`high`, `mid` index and value at each iteration, boundary updates, final index, and number of middle elements inspected.
4. **Receive Guided Feedback:** Depending on the evaluation and turn state, the backend responds with positive completion feedback, a neutral clarification (Turn 1), `Hint 1`, `Hint 2`, or a redirect.
5. **Continue Within the 3-Turn Limit:** If Turn 3 is reached without a correct explanation (or if **Show Solution** is clicked), the backend reveals the complete worked reference trace.
6. **Review Final Assessment:** Once completed, the UI displays the `understandingLabel`, a concise `explanation`, and one `recommendedNextStep`, while keeping **Start New Run** available to reset counters and try again.

---

## Technology Stack

| Layer | Technology | Purpose |
| :--- | :--- | :--- |
| **Frontend UI** | React 19, Vite 6, CSS3 | Responsive two-column learning interface and chat UI |
| **Frontend API Client** | Browser `fetch` API | Centralized JSON requests and transient error handling |
| **Backend Server** | Node.js (ES Modules), Express 4 | REST API, validation, error middleware, and CORS |
| **AI Integration** | `@google/genai` (Google Gemini SDK) | Structured JSON evaluation of learner explanations |
| **Configuration** | `dotenv` | Environment variable loading for backend secrets and model selection |
| **Session Management** | Node.js `crypto.randomUUID()`, JavaScript `Map` | In-memory session state, turn/hint enforcement, and locking |
| **Testing** | Node.js built-in `node:test` & `node:assert` | Deterministic session flow, concurrency, and isolation tests |

---

## Architecture

```mermaid
flowchart LR
    L["Learner (Browser)"] -->|"Submits explanation / Show Solution / Reset"| FE["React + Vite Frontend"]
    FE -->|"POST /api/tutor/session/*"| BE["Express Backend"]
    BE -->|"Check isProcessing lock, turnCount, hintCount"| SM["In-Memory Session Store (Map)"]
    BE -->|"Evaluate learner input + history (JSON mode)"| AI["Google Gemini API (@google/genai)"]
    AI -->|"Structured evaluation JSON"| BE
    BE -->|"Apply turn/hint policy & update session state"| SM
    BE -->|"Predictable JSON response + summary"| FE
    FE -->|"Render reply, counters & assessment"| L
```

The React frontend never communicates with Gemini directly. All prompts, API keys, turn limits, hint rules, and understanding assessments are managed server-side in `backend/services/tutor.service.js` and `backend/services/session.service.js`.

---

## Project Structure

```text
Prompt-Wars/
├── .gitignore
├── README.md
├── backend/
│   ├── .env.example                  # Backend environment variable template
│   ├── package.json                  # Backend dependencies and start script
│   ├── server.js                     # Express app, CORS, JSON/404/error middleware
│   ├── config/
│   │   ├── ai.config.js              # Gemini client initialization and key/model validation
│   │   └── tutor.prompt.js           # Fixed Socratic Binary Search system prompt & schema
│   ├── routes/
│   │   ├── ai.routes.js              # POST /api/ai/test baseline route
│   │   └── tutor.routes.js           # /api/tutor/evaluate & /api/tutor/session/* routes
│   ├── services/
│   │   ├── ai.service.js             # Reusable Gemini generateContent wrapper & error mapping
│   │   ├── session.service.js        # In-memory Map session store, UUIDs, and reset lock
│   │   └── tutor.service.js          # Evaluation, 3-turn/2-hint policy, solution & summary
│   └── tests/
│       └── session.flow.test.js      # 23 deterministic flow, concurrency, and isolation tests
└── frontend/
    ├── .env.example                  # Frontend environment variable template
    ├── index.html                    # HTML entry point
    ├── package.json                  # Frontend dependencies and Vite scripts
    ├── vite.config.js                # Vite config with GitHub Pages base path
    └── src/
        ├── App.jsx                   # Main two-column workspace layout
        ├── index.css                 # Responsive design system and chat styles
        ├── main.jsx                  # React entry point
        ├── components/
        │   ├── ConceptCard.jsx       # Binary Search concept reference card
        │   ├── Header.jsx            # App branding, status badge, and topic pill
        │   ├── PracticeProblem.jsx   # Array [3..56], highlighted target 31, instructions
        │   ├── ProgressIndicator.jsx # Turns (0/3) and Hints (0/2) counters
        │   └── TutorChat.jsx         # Session lifecycle, chat log, retry, and summary UI
        └── services/
            └── tutorApi.js           # Centralized fetch wrapper for tutor session APIs
```

---

## Installation and Local Setup

### Prerequisites
- **Node.js** `v20+` (verified with `v24.14.0`) and **npm**
- A valid **Google Gemini API key**

### 1. Clone the Repository
```sh
git clone https://github.com/akashWakade7355/Prompt-warsXPWIOIHacakthon.git
cd Prompt-warsXPWIOIHacakthon
```

### 2. Backend Setup
```sh
cd backend
npm install
cp .env.example .env
```
Edit `backend/.env` and set your actual Gemini API key and model:
```env
GEMINI_API_KEY=your_actual_api_key
GEMINI_MODEL=gemini-2.5-flash
```
Start the backend server (default port is `5001`, or specify `PORT=5002` to match `frontend/.env.example`):
```sh
PORT=5002 npm start
```

### 3. Frontend Setup
Open a second terminal from the repository root:
```sh
cd frontend
npm install
cp .env.example .env
```
Ensure `frontend/.env` points to the port your backend is running on:
```env
VITE_API_BASE_URL=http://localhost:5002
```
Start the Vite development server:
```sh
npm run dev
```

### Local URLs
- **Backend Health Check:** `http://localhost:5002/health` (or `http://localhost:5001/health` if using default port)
- **Frontend App:** `http://localhost:5173/Prompt-warsXPWIOIHacakthon/` (note the Vite `base` path configured for GitHub Pages)

---

## Environment Variables

### Backend (`backend/.env`)
| Variable | Required | Default | Description |
| :--- | :--- | :--- | :--- |
| `GEMINI_API_KEY` | Yes | — | Google Gemini API key (never exposed to frontend or Git) |
| `GEMINI_MODEL` | Yes | — | Supported Gemini model name (e.g. `gemini-2.5-flash`) |
| `PORT` | No | `5001` | Port the Express server listens on (`0.0.0.0`) |
| `ALLOWED_ORIGINS` | In production | `""` | Comma-separated list of trusted origins when `NODE_ENV=production` |

### Frontend (`frontend/.env`)
| Variable | Required | Default | Description |
| :--- | :--- | :--- | :--- |
| `VITE_API_BASE_URL` | Yes | `http://localhost:5002` | Base URL of the Express backend API |

---

## API Documentation

### `GET /health`
Verifies that the backend server is running.
- **Response (`200 OK`):**
  ```json
  {
    "success": true,
    "message": "LearnMate AI backend is running"
  }
  ```

### `POST /api/ai/test`
Baseline endpoint to verify live Gemini connectivity.
- **Request Body:** `{ "message": "Explain Binary Search in simple terms." }`
- **Response (`200 OK`):** `{ "success": true, "message": "Gemini response generated successfully", "data": { "response": "..." } }`
- **Status Codes:** `200`, `400` (invalid/empty message), `401`, `429`, `502`, `503`.

### `POST /api/tutor/evaluate`
Stateless single-turn evaluation of a Binary Search explanation using the fixed tutor prompt.
- **Request Body:** `{ "message": "Your step-by-step Binary Search explanation..." }`
- **Response (`200 OK`):** `{ "success": true, "message": "Learner response evaluated successfully", "data": { "evaluation": "partial", "isCorrect": false, "missingConcepts": [...], "misconception": null, "tutorReply": "...", "responseCategory": "hint" } }`
- **Status Codes:** `200`, `400`, `401`, `429`, `502`, `503`.

### `POST /api/tutor/session/start`
Creates a new in-memory tutoring session with zeroed counters.
- **Request Body:** `{}` (none required)
- **Response (`201 Created`):**
  ```json
  {
    "success": true,
    "data": {
      "sessionId": "00000000-0000-4000-8000-000000000000",
      "turnCount": 0,
      "maxTurns": 3,
      "hintCount": 0,
      "maxHints": 2,
      "clarificationUsed": false,
      "isCompleted": false,
      "tutorReply": "Let's work through the Binary Search problem together."
    }
  }
  ```

### `POST /api/tutor/session/message`
Submits a learner message, evaluates it via Gemini (unless empty), enforces turn/hint/clarification rules, and returns the tutor's response.
- **Request Body:**
  ```json
  {
    "sessionId": "00000000-0000-4000-8000-000000000000",
    "message": "Initially low = 0 and high = 8, so mid = 4 and array[4] = 23."
  }
  ```
- **Response (`200 OK`):**
  ```json
  {
    "success": true,
    "data": {
      "sessionId": "00000000-0000-4000-8000-000000000000",
      "turnCount": 1,
      "maxTurns": 3,
      "hintCount": 1,
      "maxHints": 2,
      "clarificationUsed": false,
      "isCompleted": false,
      "evaluation": "partial",
      "responseCategory": "hint",
      "tutorReply": "Start by identifying the first and last valid indices of the array...",
      "summary": null
    }
  }
  ```
- **Status Codes:** `200`, `400` (missing/invalid fields, >2000 chars, or session already completed), `404` (session not found), `409` (concurrent request in progress), `429` (Gemini quota exceeded), `502`/`503` (AI/network error).

### `POST /api/tutor/session/solution`
Explicitly reveals the complete Binary Search reference trace and completes the session (`Getting Started`).
- **Request Body:** `{ "sessionId": "00000000-0000-4000-8000-000000000000" }`
- **Response (`200 OK`):** Returns `isCompleted: true`, the full `REFERENCE_SOLUTION` in `tutorReply`, and `summary` (`understandingLabel`, `explanation`, `recommendedNextStep`).
- **Status Codes:** `200`, `400`, `404`, `409`.

### `POST /api/tutor/session/reset`
Resets all counters, completion status, and conversation history for an existing `sessionId`.
- **Request Body:** `{ "sessionId": "00000000-0000-4000-8000-000000000000" }`
- **Response (`200 OK`):** Returns the reset session state (`turnCount: 0`, `hintCount: 0`, `isCompleted: false`, and initial `tutorReply`).
- **Status Codes:** `200`, `400`, `404`, `409`.

---

## Security and Reliability

- **Backend-Only Secrets:** `GEMINI_API_KEY` is loaded exclusively in `backend/` via `dotenv` and is never exposed to the frontend bundle or API responses.
- **Git Secret Exclusion:** Root `.gitignore` excludes `.env`, `.env.*`, `node_modules/`, and `dist/`, while keeping `.env.example` templates.
- **Session Isolation:** Each session uses a CSPRNG UUID (`crypto.randomUUID()`) and isolated state in an in-memory `Map`.
- **Concurrency Lock:** A synchronous `isProcessing` flag on each session prevents simultaneous `/message`, `/solution`, and `/reset` requests from racing (`HTTP 409`).
- **Input Validation & Safe Errors:** Validates JSON payloads, types, and max length (`2000` chars); maps Gemini SDK errors to safe static messages; includes JSON `404` and 4-argument Express error middleware without leaking stack traces.
- **Environment-Aware CORS:** Allows `localhost` and `127.0.0.1` ports in development and restricts production (`NODE_ENV=production`) to `ALLOWED_ORIGINS`.

> **Note:** This hackathon prototype does **not** implement user authentication or persistent database storage; session IDs act as in-memory capability tokens and reset if the backend process restarts.

---

## Testing

Run the backend deterministic session flow, concurrency, and isolation test suite:
```sh
node --test backend/tests/session.flow.test.js
```
Verified **23/23 passing tests** covering:
- Session initialization, 3-turn progression, and reset
- Progressive `Hint 1` / `Hint 2` limits and Turn 3 auto-solution reveal
- Neutral clarification flow (`Demonstrated Understanding`, `Developing`, `Getting Started`)
- Empty, off-topic, and prompt-injection handling
- Explicit Show Solution and post-completion rejection
- Concurrent request locking (`409`) and simulated `429` error recovery
- Multi-session state isolation and unknown session ID handling

Verify the frontend production build:
```sh
cd frontend && npm run build
```

---

## Deployment

*Note: Deployment has not yet been executed; the instructions below describe the intended deployment setup.*

### Backend (Render)
1. Create a Web Service on Render pointing to the `backend/` root directory.
2. Set Build Command to `npm install` and Start Command to `npm start`.
3. Configure Environment Variables on Render:
   - `NODE_ENV=production`
   - `GEMINI_API_KEY=<your_api_key>`
   - `GEMINI_MODEL=gemini-2.5-flash`
   - `ALLOWED_ORIGINS=https://<your-github-username>.github.io`

### Frontend (GitHub Pages)
1. `frontend/vite.config.js` is already configured with `base: '/Prompt-warsXPWIOIHacakthon/'`.
2. Build `frontend/` with `VITE_API_BASE_URL` set to your deployed Render backend URL:
   ```sh
   cd frontend && VITE_API_BASE_URL=https://your-render-service.onrender.com npm run build
   ```
3. Publish `frontend/dist/` to GitHub Pages (e.g., via `gh-pages` or a GitHub Actions workflow).

---

## Limitations and Future Improvements

### Current Limitations
- In-memory `Map` storage means active sessions are lost if the backend restarts.
- No user accounts or session ownership verification.
- Focused on a single curated DSA topic (Binary Search).

### Future Work
- **User Authentication & Ownership:** Bind sessions to authenticated learner accounts.
- **Persistent Session Storage:** Store sessions, transcripts, and progress in a database (e.g., PostgreSQL or Redis).
- **Additional DSA Concepts:** Expand beyond Binary Search to sorting, trees, graphs, and dynamic programming.
- **Learning Analytics:** Track concept mastery trends and common misconceptions across runs.
- **Adaptive Tutoring:** Dynamically adjust hint granularity based on learner history.

---

## Contribution and License

### Contributing
1. Fork the repository and create a feature branch.
2. Keep `frontend/` and `backend/` dependencies separate and never commit `.env` files.
3. Ensure `node --test backend/tests/session.flow.test.js` and `cd frontend && npm run build` pass before opening a pull request.

### License
A license has not yet been selected for this repository (no `LICENSE` file is currently present).
