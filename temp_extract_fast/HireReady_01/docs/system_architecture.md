# System Architecture Design

This document details the production-ready system architecture design for the HireReady platform.

---

## 1. High-Level Architecture Overview

HireReady uses a decoupled, three-tier architecture style to handle client presentation, backend API services, data persistence, and AI model orchestration.

```mermaid
graph TD
    Client[React SPA Client - Vercel]
    Router[Express Router Gateway]
    Auth[Authentication Service - JWT]
    DB[(MongoDB Atlas Database)]
    Cloud[Cloudinary - PDF Storage]
    AI[AI Engine Service - Gemini/OpenAI]

    Client -->|HTTPS / API Requests| Router
    Router -->|Check JWT/Roles| Auth
    Router -->|PDF Storage| Cloud
    Router -->|Query / Mutate| DB
    Router -->|Prompting / Text Parsing| AI
```

---

## 2. Tier Breakdown

### Presentation Tier (React Frontend)
- **Framework**: Vite-bundled React.
- **Routing**: Single Page Routing using `react-router-dom` (hash/browser history API).
- **State Management**: Context-based provider (`AppProvider`). Integrates an HTTP service client wrapper to fetch data from backend REST endpoints, replacing local storage persistence.
- **Styling**: Tailwind CSS v4 for UI layouts.

### Logic Tier (Node.js/Express Backend)
- **Runtime Environment**: Node.js.
- **Web Application Framework**: Express.js.
- **Core Responsibilities**:
  - Request parsing, routing, and HTTP headers management.
  - JSON input schema validation.
  - JWT token verification and Role-Based Access Control (RBAC).
  - Multer multipart parsing for file uploads.
  - AI prompt orchestration and text extraction pipeline.
  - Exception catch blocks and centralized error logging.

### Data Tier (MongoDB Atlas & Cloudinary)
- **MongoDB Atlas**:
  - Documents storage for users, profiles, interview sessions, tests, and jobs.
  - Mongoose schemas with validations, relationships, and performance indices.
- **Cloudinary**:
  - Encrypted cloud folder repository for candidate resume PDF files.
  - Backend retrieves file URL coordinates and stores them inside the MongoDB user profiles database.

---

## 3. Core Interactions & Communication Protocols

### HTTP/REST Communication
- All client-to-server operations occur via secure HTTP requests (HTTPS).
- Data payload formats are strictly serialized JSON (`application/json`).
- Standard RESTful response layouts are enforced:
  - `200 OK` / `201 Created` for successful mutations.
  - `400 Bad Request` for schema check failures.
  - `401 Unauthorized` / `403 Forbidden` for auth token verification issues.
  - `429 Too Many Requests` for rate-limiter triggers.
  - `500 Internal Error` for server-side exceptions.

### JWT Session Flow
1. **Login**: Candidate enters password. Server validates hash, issues short access token in JSON body, and sets long-term refresh token inside an `httpOnly`, `secure`, `sameSite=strict` cookie.
2. **Accessing Routes**: Client appends `Authorization: Bearer <Access_Token>` in header arrays for protected route queries.
3. **Token Expiry**: Client intercepts `401` errors, triggers a `/refresh` query to get a fresh access token using the refresh cookie, and retries the target route.
4. **Logout**: User logs out. Server clears refresh cookie, client deletes access token from temporary memory.
