# HireReady 🚀

Welcome to **HireReady** — the world's most advanced all-in-one placement preparation platform for students in 2026. This platform acts as a mission control dashboard for students preparing for tech placements, powered by ARIA (the platform's AI brain).

## 📁 Project Structure

This project is a monorepo containing two main parts:

- **/hireready-web**: The frontend and API routes built with Next.js 15 (App Router), TypeScript, TailwindCSS, and Framer Motion.
- **/hireready-ai**: The AI backend built with FastAPI (Python) for handling ARIA logic using the Claude API.

### 🌐 Frontend Setup (hireready-web)
- **Framework:** Next.js 15
- **Styling:** TailwindCSS
- **Animations:** Framer Motion
- **Design System:** Deep navy, electric indigo, emerald, near-black with Inter and JetBrains Mono fonts. **Dark mode only.**

**Folders:**
- `/app` — all Next.js pages and routes
- `/components` — reusable UI components
- `/lib` — API clients, db connections, utilities
- `/api` — backend route handlers
- `/ai` — all ARIA AI logic and prompts
- `/styles` — global styles and Tailwind config

### 🧠 AI Backend Setup (hireready-ai)
- **Framework:** FastAPI
- **LLM:** Claude API (claude-sonnet-4-20250514)

---

## 💻 Running Locally

### Prerequisites
- Node.js (for Next.js)
- Python 3.10+ (for FastAPI)

### Running the Web App

```bash
cd hireready-web
npm run dev
```
The Next.js app will be available at `http://localhost:3000`.

### Running the AI Backend

```bash
cd hireready-ai
pip install -r requirements.txt
uvicorn main:app --reload
```
The FastAPI app will be available at `http://localhost:8000`.
