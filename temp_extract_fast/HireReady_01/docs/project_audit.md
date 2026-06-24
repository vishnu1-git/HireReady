# Project Audit: HireReady Frontend

**Project Name:** HireReady – AI Powered Placement Preparation Platform
**Platform Type:** Client-Side Single Page Application (SPA)
**Framework/Environment:** React 19 (Vite, HMR, ES Modules)

---

## 1. Directory Structure Analysis

```text
HireReady_01/
├── dist/                          # Production built static assets
├── node_modules/                  # Package dependencies
├── public/                        # Static assets (icons, images)
├── src/
│   ├── assets/                    # React component assets
│   ├── components/
│   │   ├── layout/
│   │   │   ├── Footer.jsx         # Glassmorphism application footer
│   │   │   └── Navbar.jsx         # Role-based glassmorphism header
│   │   └── ui/
│   │       └── GlassCard.jsx      # Generic glass container component
│   ├── constants/
│   │   └── mockData.js            # Initial seed questions, jobs, and profiles
│   ├── contexts/
│   │   ├── AppContext.js          # Shared context declaration
│   │   └── AppProvider.jsx        # Context state provider sync'd with localStorage
│   ├── pages/                     # Page components (13 total)
│   │   ├── AIInterview.jsx        # Mock interview simulator page
│   │   ├── AdminDashboard.jsx     # Telemetry & MCQ question bank editor
│   │   ├── AptitudeTest.jsx       # Timed aptitude test room
│   │   ├── AuthPage.jsx           # Mock authorization & fast-track demo buttons
│   │   ├── Dashboard.jsx          # Candidate milestone & statistics overview
│   │   ├── FeedbackPage.jsx       # Detailed AI interview critique sheet
│   │   ├── GroupDiscussion.jsx    # Simulated GD boardroom debate room
│   │   ├── JobBoard.jsx           # AI match score job listings
│   │   ├── LandingPage.jsx        # Hero page & interactive calculators
│   │   ├── Leaderboard.jsx        # Competitive scoring rankings board
│   │   ├── MentorDashboard.jsx    # Candidate grading & credential award panel
│   │   ├── ProfilePage.jsx        # API connector and profile tags manager
│   │   └── ResumeUpload.jsx       # ATS resume scanner & parser page
│   ├── utils/
│   │   └── aiEngine.js            # Heuristic simulation and client-side Gemini wrapper
│   ├── App.css                    # Component specific styles
│   ├── App.jsx                    # Routing configuration with Route Guards
│   ├── index.css                  # Tailwind directives and custom glass tokens
│   └── main.jsx                   # DOM render entrypoint
├── eslint.config.js               # Lint rules
├── package.json                   # Dependency definitions
├── postcss.config.js              # PostCSS processor config
├── tailwind.config.js             # Tailwind spacing and color extensions
└── vite.config.js                 # Vite plugins config
```

---

## 2. Core Architectural Components

### A. Routing Configuration (`src/App.jsx`)
- Uses `react-router-dom` (v7) for SPA view shifts.
- Implements route matching for 13 page containers.
- Implements primitive redirects for unauthorized actions using inline redirects (routed conditionally via state variables like `user`).

### B. State Management (`src/contexts/AppProvider.jsx`)
- Uses React Context API (`AppContext`).
- Manages global state variables: `theme`, `user` details, parsed `resumeData`, `interviews` history, `aptitudeHistory`, `gdRooms` participations, `aptitudeQuestions` bank, and `studentGradings` logs.
- Synchronizes all states with client-side `localStorage` via `useEffect` hook triggers.

### C. Styling Design Tokens (`src/index.css`, `tailwind.config.js`)
- Styled using Tailwind CSS v4.
- Implements custom typography (Inter and Outfit fonts imported from Google Fonts).
- Implements beautiful custom glassmorphism layers (`.glass-panel`, `.glass-panel-light`, `.glass-panel-hover`, `.glass-panel-hover-light`).
- Integrates micro-animations (e.g., typing indicator bouncing dots, scan laser overlay sliding bars).

### D. Mock Logic and Utilities (`src/utils/aiEngine.js`, `src/constants/mockData.js`)
- **Gemini API Connector**: Performs direct `fetch` queries to the Gemini REST gateway using a user-specified browser-stored API key.
- **Fallbacks**: When no API key is specified, utilizes smart heuristic promise loops to mimic file processing, mock interview evaluations, and question generation with realistic setTimeout delays.
