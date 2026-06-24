# Backend Production Requirements Specification

To support the HireReady client, we will implement a Node.js / Express backend with MongoDB and JWT auth. This document defines the configuration rules, security practices, and dependencies.

---

## 1. Technical Stack & Node Dependencies

The backend will be initialized as a separate module in `/server` or alongside the root directory.

### Core Stack
- **Engine**: Node.js (v18+)
- **HTTP Router**: Express.js
- **Database**: MongoDB Atlas via Mongoose ORM
- **File Storage**: Cloudinary (integrated client-side or backend-mediated uploads)
- **AI Integrations**: Official Google Gen AI SDK (`@google/generative-ai`) and/or OpenAI (`openai`)

### Package Configurations (`package.json`)
```json
{
  "dependencies": {
    "@google/generative-ai": "^0.1.1",
    "bcryptjs": "^2.4.3",
    "cloudinary": "^2.0.1",
    "cookie-parser": "^1.4.6",
    "cors": "^2.8.5",
    "dotenv": "^16.4.5",
    "express": "^4.19.2",
    "express-rate-limit": "^7.2.0",
    "helmet": "^7.1.0",
    "jsonwebtoken": "^9.0.2",
    "mongoose": "^8.2.1",
    "multer": "^1.4.5-lts.1",
    "pdf-parse": "^1.1.1"
  },
  "devDependencies": {
    "nodemon": "^3.1.0"
  }
}
```

---

## 2. Server Directory Structure

We will implement a clean MVC/Service separation structure:

```text
server/
├── config/
│   ├── db.js                 # MongoDB connection logic
│   └── cloudinary.js         # Cloudinary configuration
├── controllers/
│   ├── authController.js     # Signup, login, verification, tokens
│   ├── userController.js     # Profiles and skill tracking
│   ├── resumeController.js   # PDF upload and parsing controllers
│   ├── interviewController.js# AI session and transcript evaluation
│   ├── aptitudeController.js # Quizzes generator and validation
│   ├── jobController.js      # Job board posts and applications
│   ├── leaderboardController.js # Rank aggregates calculation
│   └── mentorController.js   # Mentor reviews management
├── middleware/
│   ├── authMiddleware.js     # JWT extraction and role validation
│   ├── errorMiddleware.js    # Central error handler
│   └── uploadMiddleware.js   # Multer file parsing filters
├── models/
│   ├── User.js               # Credentials and profile details
│   ├── InterviewSession.js   # Complete AI interview sessions
│   ├── AptitudeQuestion.js   # Questions repository
│   ├── AptitudeResult.js     # User timed test grades
│   ├── GroupDiscussion.js    # GD session logs
│   ├── Job.js                # Recruitment listings
│   ├── Application.js        # Candidate applications
│   └── AuditLog.js           # Admin telemetry logs
├── routes/
│   ├── authRoutes.js
│   ├── userRoutes.js
│   ├── resumeRoutes.js
│   ├── interviewRoutes.js
│   ├── aptitudeRoutes.js
│   ├── jobRoutes.js
│   ├── leaderboardRoutes.js
│   └── mentorRoutes.js
├── services/
│   ├── aiService.js          # Prompts and LLM client handlers
│   └── parsedService.js      # Text audit helpers
├── utils/
│   └── tokenGenerator.js     # JWT token helpers
├── .env.example              # Config placeholders
├── index.js                  # Express bootstrap entrypoint
└── package.json
```

---

## 3. Core REST API Design Patterns

### Authentication
- `POST /api/auth/register` - Create user
- `POST /api/auth/login` - Verify password, return short access token in JSON body, and set long-term refresh token in HttpOnly secure cookie
- `POST /api/auth/refresh` - Validate refresh cookie, return new access token
- `POST /api/auth/logout` - Clear refresh cookie
- `POST /api/auth/forgot-password` - Generate reset token, send mail trigger mock
- `POST /api/auth/reset-password` - Reset credentials

### Resume
- `POST /api/resume/upload` - Accept multipart PDF files, extract text via `pdf-parse`, process via Gemini, save to DB, and return JSON parsing scorecard

### AI Mock Interview
- `POST /api/interview/start` - Create session, generate track questions based on resume
- `POST /api/interview/evaluate` - Accept question-answer, evaluate with LLM, log to DB
- `GET /api/interview/history` - Retrieve all user interviews
- `GET /api/interview/feedback/:id` - Fetch detailed report

### Aptitude tests
- `GET /api/aptitude/questions` - Fetch questions subset based on category
- `POST /api/aptitude/submit` - Validate choices, log results
- `GET /api/aptitude/history` - Fetch candidate test history

---

## 4. Production Security Hardening

To make this platform production-grade, we will enforce:
1. **Helmet**: Sets HTTP security headers to protect from common web attacks.
2. **CORS Configuration**: Restricts origin requests to target production client URLs.
3. **Rate Limiting**: Enforces max request rates on authentication and AI generation endpoints to prevent DDoS and API budget depletion.
4. **Mongo Sanitization**: Sanitizes input fields against MongoDB Operator Injection.
5. **JSON Input Validation**: Enforces field validation rules using schema checkers on request payloads.
