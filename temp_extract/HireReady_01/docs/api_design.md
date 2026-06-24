# API Design Specification

This document details the REST API specification, detailing the request/response payloads, headers, auth flows, and rate limits.

---

## 1. Authentication Endpoints

### 1.1 Register User
- **Method / Path**: `POST /api/auth/register`
- **Request Body**:
  ```json
  {
    "name": "John Doe",
    "email": "john@example.com",
    "password": "SecurePassword123",
    "role": "student"
  }
  ```
- **Response (201 Created)**:
  ```json
  {
    "success": true,
    "message": "User registered successfully. Verification email sent."
  }
  ```

### 1.2 Login User
- **Method / Path**: `POST /api/auth/login`
- **Request Body**:
  ```json
  {
    "email": "john@example.com",
    "password": "SecurePassword123"
  }
  ```
- **Response Headers**:
  - `Set-Cookie: refreshToken=jwt_token_here; HttpOnly; Secure; SameSite=Strict; Max-Age=604800`
- **Response (200 OK)**:
  ```json
  {
    "success": true,
    "accessToken": "short_lived_jwt_access_token",
    "user": {
      "id": "user_id_hex",
      "name": "John Doe",
      "email": "john@example.com",
      "role": "student"
    }
  }
  ```

### 1.3 Refresh Access Token
- **Method / Path**: `POST /api/auth/refresh`
- **Request Cookies**: `refreshToken=jwt_token_here`
- **Response (200 OK)**:
  ```json
  {
    "success": true,
    "accessToken": "new_short_lived_jwt_access_token"
  }
  ```

### 1.4 Logout User
- **Method / Path**: `POST /api/auth/logout`
- **Response Headers**:
  - `Set-Cookie: refreshToken=; HttpOnly; Max-Age=0`
- **Response (200 OK)**:
  ```json
  {
    "success": true,
    "message": "Logged out successfully"
  }
  ```

---

## 2. Resume Endpoints (Protected: Student)

### 2.1 Upload & Parse Resume
- **Method / Path**: `POST /api/resume/upload`
- **Headers**: `Authorization: Bearer <accessToken>`
- **Request Body (Multipart Form)**:
  - `file`: Resume file (PDF, max 5MB)
- **Response (201 Created)**:
  ```json
  {
    "success": true,
    "experienceLevel": "Fresher",
    "skills": ["React", "JavaScript", "HTML", "CSS", "Git"],
    "atsScore": 82,
    "improvements": [
      "Add quantifiable metrics to project descriptions.",
      "Include active GitHub project links."
    ],
    "suggestedRoles": ["Junior Frontend Developer"]
  }
  ```

---

## 3. AI Interview Endpoints (Protected: Student)

### 3.1 Start Mock Interview Session
- **Method / Path**: `POST /api/interview/start`
- **Headers**: `Authorization: Bearer <accessToken>`
- **Request Body**:
  ```json
  {
    "track": "Frontend Development"
  }
  ```
- **Response (201 Created)**:
  ```json
  {
    "success": true,
    "sessionId": "session_id_hex",
    "questions": [
      "Explain the difference between state and props in React.",
      "What is the purpose of useEffect Hook?",
      "How do you optimize web applications for fast load times?"
    ]
  }
  ```

### 3.2 Submit Question Evaluation
- **Method / Path**: `POST /api/interview/evaluate`
- **Headers**: `Authorization: Bearer <accessToken>`
- **Request Body**:
  ```json
  {
    "sessionId": "session_id_hex",
    "question": "What is the purpose of useEffect Hook?",
    "userAnswer": "It handles side effects like data fetching or timers."
  }
  ```
- **Response (200 OK)**:
  ```json
  {
    "success": true,
    "score": 76,
    "feedback": "Good, but could mention dependency arrays and cleanups.",
    "strengths": "Identified side effects correctly.",
    "improvements": "Discuss cleanup routines.",
    "idealKeywords": ["Side effects", "Dependency array", "Cleanup return"]
  }
  ```

### 3.3 Save Session Analytics
- **Method / Path**: `POST /api/interview/complete`
- **Headers**: `Authorization: Bearer <accessToken>`
- **Request Body**:
  ```json
  {
    "sessionId": "session_id_hex"
  }
  ```
- **Response (200 OK)**:
  ```json
  {
    "success": true,
    "overallScore": 84,
    "commRating": 88,
    "techRating": 85,
    "starRating": 80
  }
  ```

---

## 4. Aptitude Endpoints (Protected: Student)

### 4.1 Fetch Practice Questions
- **Method / Path**: `GET /api/aptitude/questions?category=Quantitative`
- **Headers**: `Authorization: Bearer <accessToken>`
- **Response (200 OK)**:
  ```json
  {
    "success": true,
    "questions": [
      {
        "id": "q_id_hex",
        "question": "If log 27 = 1.431, what is the value of log 9?",
        "options": ["0.934", "0.945", "0.954", "0.958"]
      }
    ]
  }
  ```

### 4.2 Submit Aptitude Answers
- **Method / Path**: `POST /api/aptitude/submit`
- **Headers**: `Authorization: Bearer <accessToken>`
- **Request Body**:
  ```json
  {
    "category": "Quantitative",
    "answers": {
      "q_id_hex_1": 2,
      "q_id_hex_2": 0
    }
  }
  ```
- **Response (200 OK)**:
  ```json
  {
    "success": true,
    "score": 80,
    "correct": 4,
    "total": 5,
    "results": [
      {
        "questionId": "q_id_hex_1",
        "isCorrect": true,
        "correctIndex": 2,
        "explanation": "log 9 = 2 * log 3 = 0.954."
      }
    ]
  }
  ```

---

## 5. Job Board Endpoints (Protected: Student)

### 5.1 Fetch Job Vacancies
- **Method / Path**: `GET /api/jobs?search=React&type=Full-time`
- **Headers**: `Authorization: Bearer <accessToken>`
- **Response (200 OK)**:
  ```json
  {
    "success": true,
    "jobs": [
      {
        "id": "job_id_hex",
        "title": "Software Engineer",
        "company": "Google",
        "location": "Hyderabad",
        "salary": "₹18-28 LPA"
      }
    ]
  }
  ```

### 5.2 Submit Application
- **Method / Path**: `POST /api/jobs/apply`
- **Headers**: `Authorization: Bearer <accessToken>`
- **Request Body**:
  ```json
  {
    "jobId": "job_id_hex"
  }
  ```
- **Response (201 Created)**:
  ```json
  {
    "success": true,
    "message": "Application submitted successfully."
  }
  ```
