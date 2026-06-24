# Missing Production Features and Mocks Audit

Currently, the HireReady application functions entirely client-side. The following features are mocked or rely on temporary client storage, and must be replaced with robust backend services:

---

## 1. Authentication & Role-Based Access Control (RBAC)
- **Current Mock**: Auth page implements an insecure login wrapper by setting user object directly to local storage. Passwords are bypassed.
- **Production Requirement**:
  - Secure registration and credential hashing using `bcryptjs`.
  - Secure token issuance using JWT (JSON Web Tokens) with a short-lived access token and a long-lived refresh token stored in `httpOnly` secure cookies.
  - Active route protection middleware on the server to restrict actions based on roles: `student` (candidate), `mentor`, and `admin`.
  - Account actions: Email verification, password reset tokens, and active session termination.

---

## 2. ATS Resume Scanner & Parser
- **Current Mock**: Accepts mock template clicks. Dragging files parses a static dummy string using client-side regular expressions or an optional client Gemini key.
- **Production Requirement**:
  - Actual file upload controller (supporting PDF and DOCX formats).
  - Backend text extraction engine (e.g., `pdf-parse` or similar libraries).
  - Integration with a secure backend LLM service (Google Gemini or OpenAI) to perform key skill extraction, calculate ATS rating indexes, and generate layout improvements.
  - Cloud storage integration (e.g., Cloudinary) to store uploaded resume PDFs.

---

## 3. Dynamic AI HR Interview Room
- **Current Mock**: Interview questions are preloaded from a static client bank or generated via client-side Gemini API calls. Evaluations are client-side heuristics.
- **Production Requirement**:
  - Backend interview session managers that generate personalized question sheets by pulling skills from the candidate's database profile.
  - Secure backend LLM connectors that evaluate transcripts for strengths, weakness points, keyword match percentages, communication clarity, and STAR structure scores.
  - Database persistence for interview sessions and detailed transcripts.

---

## 4. Competitive Timed Aptitude Tests
- **Current Mock**: Questions are sliced from a hardcoded array in `mockData.js`. Attempt records are synced to local storage.
- **Production Requirement**:
  - Server-side database repository of quantitative, logical, and verbal questions.
  - Backend test initiator that generates a randomized question set for a given difficulty and category.
  - Server-side verification of correct answers upon submission (preventing client-side tampering).
  - Performance analytics metrics stored in database profiles.

---

## 5. Live Group Discussion boardrooms
- **Current Mock**: Peers speak sequentially in a deterministic script sequence. Evaluations are calculated based on simple word count heuristics.
- **Production Requirement**:
  - Simulated active group debate boards.
  - Dynamic AI peers driven by structured prompts that respond to user interjections in real-time.
  - Server-side analysis of transcripts to score collaborative validation, vocabulary, and relevance.

---

## 6. Job Board CRUD & Recruitment Pipeline
- **Current Mock**: Jobs list is a static array. Applying sets a visual flag. Saved jobs are local lists.
- **Production Requirement**:
  - Full CRUD operations for job posts (accessible by recruiters or admin accounts).
  - Application controller: Candidates submit applications, upload resume files, and track states (e.g., `Applied`, `Reviewing`, `Interview Scheduled`, `Hired`).
  - Search indices on job titles, tags, and locations.

---

## 7. Global Leaderboards
- **Current Mock**: Displays static mock candidate ranks.
- **Production Requirement**:
  - Aggregation engine running on MongoDB to calculate active candidate ranks based on a weighted formula:
    $$\text{Total Score} = (\text{Avg Interview Score} \times 0.5) + (\text{Avg Aptitude Score} \times 0.4) + (\text{GD Participation} \times 0.1)$$
  - Monthly and global ranking lists.

---

## 8. Mentor & Admin Control Panels
- **Current Mock**: Mentors grade local list elements. Admins edit local questions list.
- **Production Requirement**:
  - Secure Mentor grading pipeline: candidates submit mock recordings, which queue in a global database collection for Mentors to review and grade.
  - Admin dashboards with comprehensive telemetry: user CRUD, system performance logs, active collections count, and audit trails.
