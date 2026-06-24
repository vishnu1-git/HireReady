# Production Deployment Plan

This document details the configuration pipelines, hosting environments, SSL, CDN, database provisioning, and env variables for deploying the full-stack HireReady application.

---

## 1. Hosting Environment Breakdown

We will split the application into two separate services to maximize reliability, performance, and scaling flexibility.

```text
+------------------------------------+      HTTPS      +-----------------------------------------+
| PRESENTATION PRESENTATION          | --------------> | LOGIC API SERVER                        |
| React SPA Client (Static HTML/JS)  |                 | Node.js / Express Web Service           |
| Hosted on: Vercel CDN              | <-------------- | Hosted on: Railway / Render (VM Container)|
+------------------------------------+   JSON / Set    +-----------------------------------------+
                                           Cookies                          |
                                                                            v
                                                       +-----------------------------------------+
                                                       | PERSISTENCE DATABASE                    |
                                                       | MongoDB Atlas Replica Sets              |
                                                       +-----------------------------------------+
```

### Presentation Tier (Vercel)
- **Deployment model**: Static site generation / SPA build.
- **CDN**: Edge routing distribution globally.
- **SSL**: Automatic Let's Encrypt renewal setup.

### Backend Logic Tier (Railway/Render)
- **Deployment model**: Continuous build from Git repository trigger on the `/server` folder.
- **Environment**: Node.js v18 LTS container.
- **SSL/TLS**: Proxy-level automatic certificates.

---

## 2. Environment Variables Configuration

The following secret key profiles must be configured in each environment.

### Backend API Server Config (`server/.env`)
```bash
PORT=5000
NODE_ENV=production

# Database
MONGODB_URI=mongodb+srv://<username>:<password>@cluster0.mongodb.net/hireready?retryWrites=true&w=majority

# Tokens Configuration
JWT_SECRET=super_secure_access_token_cryptography_key_hash_value_90210
JWT_REFRESH_SECRET=super_secure_refresh_token_cryptography_key_hash_value_88301
JWT_ACCESS_EXPIRE=15m
JWT_REFRESH_EXPIRE=7d

# File Storage Configuration
CLOUDINARY_CLOUD_NAME=cloudinary_cloud_name
CLOUDINARY_API_KEY=cloudinary_api_key
CLOUDINARY_API_SECRET=cloudinary_api_secret

# AI Models Service key
GEMINI_API_KEY=google_studio_gemini_api_key
```

### Client Frontend Config (`.env.production`)
```bash
VITE_API_URL=https://hireready-backend.up.railway.app
```

---

## 3. Database & File Storage Provisioning

1. **MongoDB Atlas**:
   - Provision a free M0 Sandbox cluster or a dedicated server.
   - Whitelist all incoming connection IPs (or configure private peering if hosting backend on the same cloud).
   - Generate database user credentials with full read/write access schemas.
2. **Cloudinary**:
   - Register an account, fetch credentials, and define standard folder target configurations (`hireready/resumes`).

---

## 4. Build & CI/CD Pipelines

### GitHub Actions Integration Workflow
- We will set up a CI pipeline that runs upon push triggers to the `main` branch.
- Checks:
  1. Frontend dependency installations and build validations:
     ```bash
     npm install
     npm run build
     ```
  2. Server unit and integration tests verification:
     ```bash
     cd server
     npm install
     npm test
     ```
