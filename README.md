# CollabLearn — Production-Grade Collaborative Online Learning Platform

> A full-stack, collaborative online learning management and examination platform engineered for university final-year capstone submission. Built with React 18, Node.js, TypeScript, local MongoDB, WebRTC, Socket.io, Tesseract.js OCR, and Google Gemini / Ollama AI.

---

## 1. Quickstart Guide (Running on Your Laptop)

CollabLearn is built to run directly on your laptop with **Node.js** and **local MongoDB**. No Docker or paid cloud services are required for local development.

### Step 1: Ensure Local MongoDB is Running
On Windows, if MongoDB is installed locally (e.g. at `D:\MongoDB`), launch it in a separate PowerShell terminal:

```powershell
# Start MongoDB daemon with your data directory
"D:\MongoDB\MongoDB\Server\8.3\bin\mongod.exe" --dbpath "D:\MongoDB\data"
```
*(Or start the Windows MongoDB Service from `services.msc` if installed as a background service).*

Verify that MongoDB is listening on the standard port `27017` (`mongodb://127.0.0.1:27017/collablearn`).

---

### Step 2: Seed the Database with 8 Real Curricula
CollabLearn includes 8 real, production curricula with actual YouTube video lectures, original technical notes, quizzes, and exams:

```bash
# From the repository root
npm run seed
```
*(To wipe and re-seed from scratch anytime, run: `npm run seed:reset`)*.

---

### Step 3: Start the Application (One Command)
Start both the React frontend and Node.js backend simultaneously:

```bash
npm run dev
```

- **Frontend Client**: [http://localhost:5173](http://localhost:5173)
- **Backend API**: [http://localhost:5000/api/v1](http://localhost:5000/api/v1)
- **Health Check**: [http://localhost:5000/health](http://localhost:5000/health)

---

## 2. Pre-Seeded Demo User Accounts

All seed passwords are pre-configured:

| Role | Name | Email | Password | Access / Capabilities |
|---|---|---|---|---|
| **Admin** | University Registrar | `admin@collablearn.edu` | `AdminPass123!` | Platform analytics, teacher approvals, CSV data export, system administration |
| **Teacher** | Dr. Rajesh Verma | `dr.rajesh.verma@example.com` | `TeacherPass123!` | Full-Stack & Python instructor, Teacher Studio, quiz authoring, live class host |
| **Teacher** | Prof. Anita Desai | `prof.anita.desai@example.com` | `TeacherPass123!` | DSA & Database instructor, assignment grading, cohort discussions |
| **Teacher** | Vikram Singhania | `vikram.singhania@example.com` | `TeacherPass123!` | Systems & ML instructor, student doubt mentoring |
| **Student** | Aarav Sharma | `aarav.sharma@example.com` | `StudentPass123!` | Enrolled in 4 courses, high XP, streak leader, certificate ready |
| **Student** | Diya Patel | `diya.patel@example.com` | `StudentPass123!` | Enrolled in Web Dev & Python, active quiz attempts |
| **Student** | Rohan Mehta | `rohan.mehta@example.com` | `StudentPass123!` | Active student in DSA & Database courses |

*(An additional 9 students are also seeded in the database).*

---

## 3. Project Architecture & Monorepo Structure

```
CollabLearn/
├── client/                     # React 18 + Vite + TypeScript Frontend
│   ├── src/
│   │   ├── components/         # UI Tokens (Buttons, Badges, Cards, Navbar, Footer)
│   │   ├── pages/              # Routed Views (Catalog, Player, Quiz, AI, Studio, Live)
│   │   ├── store/              # Zustand Session & Toast stores
│   │   └── lib/api.ts          # Typed HTTP Client with Automatic Token Refresh
│   ├── tailwind.config.js      # Strict Non-AI Color Palette Tokens
│   └── package.json
│
├── server/                     # Node.js + Express + TypeScript Backend
│   ├── src/
│   │   ├── config/             # Zod-validated environment config & DB connection
│   │   ├── controllers/        # Express Route Handlers
│   │   ├── models/             # 24 Mongoose Schemas (Typed & Indexed)
│   │   ├── routes/             # REST API Endpoints (/api/v1/*)
│   │   ├── services/           # Business Logic (AI, RAG, WebRTC, Quizzes, Certificates)
│   │   ├── socket/             # Socket.io Room Chat & WebRTC Signaling
│   │   └── seed/               # Idempotent Seeder for 8 Real Courses
│   ├── test/                   # Vitest Unit & Integration Suites
│   └── package.json
│
├── docs/                       # Comprehensive Architecture & Design Docs
│   ├── ARCHITECTURE.md         # Full Technical Architecture
│   ├── DESIGN_SYSTEM.md        # Color Tokens, Typography, and Layout Specifications
│   ├── ER_DIAGRAM.md           # 24 Database Collections and Relationships
│   ├── CONTENT_SOURCES.md      # Real YouTube Curricula Attributions
│   └── PROJECT_REPORT_NOTES.md # Academic Report & Viva Defense Notes
│
├── e2e/                        # Playwright End-to-End Test Specifications
├── .github/workflows/ci.yml    # Continuous Integration Pipeline
├── Dockerfile.client           # Multi-Stage Production Client Container
├── Dockerfile.server           # Multi-Stage Production Server Container
├── docker-compose.yml          # Containerized Orchestration (Optional Extra)
├── DECISIONS.md                # Engineering Log of All Technical Decisions
├── TEST_CHECKLIST.md           # Verification Audit Checklist
└── package.json                # Root Workspaces Configuration
```

---

## 4. Key Feature Overview

### 🎓 Classroom & Learning Experience
- **Interactive Player**: Embedded YouTube IFrame with seconds-precision playback saving and automatic resumption on return.
- **Personal Timestamped Notes**: Create personal notes linked to exact video timestamps; click any timestamp to seek the video player immediately.
- **Course Bookmarks**: Bookmark critical lecture moments with custom labels.
- **Progress Tracking**: Real-time percentage completion ticks with milestone confetti celebrations.

### 🤖 AI Academic Suite (Google Gemini + Local Ollama Fallback)
1. **Course Doubt Solver (RAG)**: Retrieves top semantic chunks from actual lecture notes and synthesizes precise answers with source citations.
2. **Image Problem OCR**: Upload homework photo or equation $\rightarrow$ Tesseract.js neural OCR extracts text $\rightarrow$ AI solves step-by-step.
3. **AI Quiz Generator**: Upload technical notes or lecture text $\rightarrow$ AI generates structured JSON MCQs $\rightarrow$ Faculty reviews and publishes.
4. **Lesson Summarizer & Flashcards**: Generates concise summaries, key technical takeaways, and interactive memory flashcards.
5. **Weak Topics Recommendations**: Analyzes quiz attempts to recommend targeted lessons for revision.
6. **Multilingual Toggle**: Instant switching across English, Hindi, and Gujarati for AI responses.

### 📹 Real-Time WebRTC Live Classrooms & Chat
- **Live Class**: Google Meet-style WebRTC mesh with camera/mic toggles, screen-sharing, raising hands, and in-room chat.
- **Course Discussion Rooms**: Full-duplex messaging with typing indicators, online roster, and thread replies.
- **Private Doubt Chat**: Direct 1-on-1 messaging between students and faculty.

### 🏆 Gamification & Analytics
- **XP & Streaks**: Earn XP for course completions, quiz passes, and daily active streaks.
- **Global Leaderboard**: Podium presentation for Top 3 performers and ranked table of platform scholars.
- **Institutional Analytics**: Student performance metrics, faculty course telemetry, admin oversight, and CSV data downloads.

### 📜 Digital Certificates & Razorpay Payments
- **Verifiable PDF Certificates**: Dynamic vector A4 landscape certificates generated with PDFKit featuring forest green borders (`#1F4D3A`), amber seals (`#E8A33D`), and unique cryptographic IDs (`CL-YYYY-XXXX`).
- **Public Verification**: Anyone can verify student credentials at `/verify/:code`.
- **Razorpay Test Payments**: Complete order creation, simulated test checkout, and HMAC-SHA256 signature verification.

---

## 5. Available Scripts

| Command | Purpose |
|---|---|
| `npm run dev` | Concurrently starts both React Client (5173) and Express Server (5000) |
| `npm run dev:client` | Starts Vite development server for the frontend |
| `npm run dev:server` | Starts tsx watch server for backend API |
| `npm run build` | Builds TypeScript server and bundles client via Vite |
| `npm run seed` | Seeds MongoDB with users, badges, and 8 real courses |
| `npm run seed:reset` | Resets and re-seeds database with fresh initial state |
| `npm test` | Runs all Vitest unit and integration test suites |
| `npm run test:e2e` | Runs Playwright end-to-end browser tests |
| `npm run lint` | Runs TypeScript and code validation checks |

---

## 6. Environment Configuration (`server/.env`)

Default variables are pre-configured in `server/.env`:

```env
PORT=5000
NODE_ENV=development
CLIENT_URL=http://localhost:5173
MONGODB_URI=mongodb://127.0.0.1:27017/collablearn
MONGODB_TEST_URI=mongodb://127.0.0.1:27017/collablearn_test
JWT_ACCESS_SECRET=collablearn_dev_access_secret_super_secure_32chars_min!
JWT_REFRESH_SECRET=collablearn_dev_refresh_secret_super_secure_32chars_min!
STORAGE_DRIVER=local
EMAIL_PROVIDER=ethereal
AI_PROVIDER=gemini
GEMINI_API_KEY=
OLLAMA_BASE_URL=http://localhost:11434
OLLAMA_MODEL=llama3
RAZORPAY_KEY_ID=rzp_test_placeholder_key
RAZORPAY_KEY_SECRET=rzp_test_placeholder_secret
```
*(If you have a free Google Gemini API key, paste it into `GEMINI_API_KEY` for live AI inferences; otherwise CollabLearn automatically runs in safe fallback or local Ollama mode).*
