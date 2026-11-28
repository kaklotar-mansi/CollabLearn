# CollabLearn: Project Report, Architecture & Viva Guide

## 1. Executive Summary & Problem Statement

Modern learning management systems (LMS) often suffer from passive consumption paradigms—students watch pre-recorded lectures in isolation without contextual doubt resolution, collaborative classrooms, or verifiable assessment feedback. 

**CollabLearn** is a production-grade, full-stack collaborative online learning platform engineered to address these challenges. It integrates structured modular video curricula with:
- **Retrieval-Augmented Generation (RAG) AI Doubt Assistance:** Domain-bounded reasoning over actual lesson notes and lecture transcripts.
- **Computer Vision (OCR) Problem Solving:** Instant optical character extraction from handwritten or photographed problem sets via Tesseract.js.
- **WebRTC Multi-Peer Real-Time Cohort Classrooms:** Real-time audio, video, screen-sharing, raising hands, and in-room chat.
- **Automated Examination & Gamification Engine:** Multi-format timed quizzes with anti-cheat state sanitization, experience points (XP), daily streaks, and competitive leaderboards.
- **Cryptographically Verifiable Academic Credentials:** Dynamic vector PDF certificate generation via PDFKit with public code validation.
- **Razorpay Sandbox Payment Gateway:** Full order initialization and HMAC-SHA256 signature verification.

---

## 2. Technical Stack Specification

| Subsystem | Technology | Architectural Rationale |
|---|---|---|
| **Frontend Framework** | React 18 + TypeScript + Vite | Virtual DOM efficiency, strict type contracts, and sub-100ms HMR build times. |
| **Styling & Design System** | Tailwind CSS (Editorial Serif/Inter) | Zero-runtime CSS extraction adhering strictly to non-AI editorial aesthetics (`#FAF8F4` canvas, `#1F4D3A` deep forest primary, `#E8A33D` amber accent). |
| **State & Data Fetching** | Zustand + TanStack Query (v5) | Lightweight client session storage (Zustand) decoupled from server cache, stale-while-revalidate, and network state (React Query). |
| **Backend Runtime** | Node.js + Express (ES Modules) | Asynchronous non-blocking event loop ideal for high-concurrency API and WebRTC signaling gateways. |
| **Database & ODM** | MongoDB + Mongoose 8.x | High-throughput document storage with schema indexing, compound uniqueness constraints, and transactional consistency. |
| **Real-Time Communication** | Socket.io + WebRTC (Google STUN) | Full-duplex WebSocket messaging for room chat and low-latency peer-to-peer WebRTC media exchange. |
| **Artificial Intelligence** | Google Gemini 1.5 Flash + Ollama | High-speed multi-lingual (English, Hindi, Gujarati) generative inference with local offline fallback. |
| **OCR Vision Engine** | Tesseract.js | Client/Server WASM-based neural optical character recognition without third-party cloud data leakage. |
| **Document Processing** | PDFKit & pdf-parse | Deterministic vector coordinate certificate rendering and automated text chunking. |
| **Testing & CI** | Vitest, Supertest, Playwright, GitHub Actions | Blazing fast ESM unit tests and headless Chromium end-to-end browser workflows. |

---

## 3. Database Entity Relationship Model (24 Collections)

CollabLearn structures data into 24 specialized Mongoose schemas:

1. **`User`**: Core identity with roles (`student`, `teacher`, `admin`), approval status (`pending`, `active`, `suspended`), bcrypt password hash, XP, and streak telemetry.
2. **`Course`**: Curriculum metadata, instructor relationship, category, difficulty level, pricing, and publication status.
3. **`Section`**: Hierarchical module groupings within a course.
4. **`Lesson`**: Unit content supporting embedded YouTube videos, local uploads, rich-text technical notes, and downloadable assets.
5. **`Enrollment`**: Student course registration, aggregate completion percentage, and completed lesson ID arrays.
6. **`Progress`**: High-resolution playback state saving last video timestamp in seconds and completion flags.
7. **`Quiz`**: Timed examination containers with randomized ordering, passing percentage thresholds, and XP reward allocations.
8. **`Question`**: Individual items supporting Single MCQ, Multi-Select MCQ, and True/False with explanation text.
9. **`QuizAttempt`**: Audit records of student answers, calculated score percentages, points awarded, and pass/fail states.
10. **`Assignment`**: Practical coding/written briefs with due dates and submission requirements.
11. **`Submission`**: Student artifact uploads, grading feedback, and marks.
12. **`Review`**: Course feedback and 1-5 star ratings restricted strictly to enrolled students.
13. **`Notification`**: In-app notifications for lesson releases, grades, and scheduled live lectures.
14. **`ChatMessage`**: Persistent room messaging with thread relationships and user attributions.
15. **`DoubtThread`**: Public or private student-to-faculty question and answer threads.
16. **`AIChat`**: History of conversational doubt interactions with language tracking (`en`, `hi`, `gu`).
17. **`ContentChunk`**: Pre-computed lesson embeddings and textual excerpts powering vector and keyword RAG search.
18. **`Badge`**: Platform achievement milestones (e.g., First Lesson, Perfect Quiz, Week Streak).
19. **`UserBadge`**: Junction linking students to unlocked badges with unlock timestamps.
20. **`Payment`**: Transaction audit tracking Razorpay Order IDs, Payment IDs, signatures, amounts, and statuses (`created`, `captured`, `failed`).
21. **`Certificate`**: Verifiable academic credentials recording unique identifiers (`CL-YYYY-XXXX`), student names, course titles, and PDF URLs.
22. **`LiveSession`**: WebRTC room metadata, instructor host IDs, scheduled start times, and recording URLs.
23. **`Bookmark`**: Student video moments saved with exact second offsets.
24. **`Note`**: Personal student annotations associated with a lesson and optional video timestamps.

---

## 4. Key Architectural Implementations

### 4.1 Secure Anti-Cheat Quiz Engine
- **Pre-Submission Question Redaction:** When a student requests `/api/v1/quizzes/:id/take`, the controller projects out `correctOptionIndices` and `explanation`. Students receive only options and question text, preventing browser DevTools inspection.
- **Server-Side Deterministic Auto-Grading:**
  $$\text{isCorrect} = (\text{sortedSelected} \equiv \text{sortedCorrect})$$
  Partial or duplicate index injections are rejected. Attempts are logged immutably, awarding XP and updating streaks upon passing.

### 4.2 Retrieval-Augmented Generation (RAG) AI Architecture
1. **Document Ingestion:** Lesson notes and transcripts are segmented into 500-token chunks with 50-token semantic overlap.
2. **Context Retrieval:** Incoming student queries trigger semantic similarity matching (via Gemini embedding API) or keyword token matching against the course's pre-computed `ContentChunk` index.
3. **Bounded Synthesis:** Gemini 1.5 Flash is injected with a strict system prompt forbidding hallucinations outside the course curriculum. The response includes citations to specific lessons and adapts dynamically to English, Hindi, or Gujarati.
4. **Resilient Fallback:** If cloud API quotas are exhausted, the server transparently routes inference to local Ollama (`llama3`).

### 4.3 WebRTC Signaling & Real-Time Classroom
- Socket.io acts as the central signaling plane orchestrating the WebRTC handshake:
  1. Instructor emits `live:start-room`, creating a room channel.
  2. Students emit `live:join-room`, notifying peers.
  3. Peers exchange SDP offers/answers (`webrtc:offer`, `webrtc:answer`) and ICE candidates (`webrtc:ice-candidate`) via Google public STUN servers (`stun:stun.l.google.com:19302`).
  4. Media streams (video, audio, screen share) flow peer-to-peer without server transcoding bottlenecks.

### 4.4 Cryptographic PDF Certificate Conferment
- Upon reaching 100% course completion (`completionPercentage === 100`), students trigger `/api/v1/certificates/claim/:courseId`.
- The server initializes `PDFKit` in A4 landscape orientation, drawing a double-line forest green border (`#1F4D3A`), amber vector seals (`#E8A33D`), high-resolution typography, student names, instructor signatures, and a unique cryptographic verification identifier (`CL-2026-XXXX`).
- Anyone can verify the authenticity of a credential via `/verify/:code`.

---

## 5. College Viva Q&A Guide

### Q1: Why did you choose a Monorepo architecture instead of two separate repositories?
**Answer:** A monorepo with npm workspaces allows unified dependency management, atomic commits across client and server, shared TypeScript type contracts, and single-command local orchestration (`npm run dev`) using `concurrently`. This ensures that API modifications and client consumers are never out of sync.

### Q2: How does the system handle security and session hijacking?
**Answer:**
1. Authentication tokens are issued as short-lived JWT access tokens (15 minutes) and long-lived refresh tokens (7 days).
2. Refresh tokens are stored strictly in `httpOnly`, `SameSite=Strict`, `secure` cookies, rendering them inaccessible to malicious client scripts (XSS).
3. The server validates all incoming request bodies using Zod schemas before hitting controllers.
4. Helmet applies strict HTTP response headers, while `express-rate-limit` prevents brute-force credential stuffing.

### Q3: How does the AI Doubt Solver ensure it doesn't give incorrect or irrelevant answers?
**Answer:** We implemented a Retrieval-Augmented Generation (RAG) pipeline. Instead of sending the student's question directly to the LLM, the backend queries the database for `ContentChunk` records belonging exclusively to that course. The LLM is provided with this retrieved context and instructed through prompt constraints: *"Only answer based on the provided course material. If the material does not cover the question, state that clearly."*

### Q4: Why is WebRTC preferred over RTMP/HLS for live classroom sessions?
**Answer:** RTMP and HLS streaming introduce latencies between 5 to 30 seconds, which disrupts live student-teacher dialogue. WebRTC operates with sub-second peer-to-peer latency (<500ms) over UDP, allowing natural real-time question asking, screen sharing, and audio interaction.

### Q5: How do you verify Razorpay payments securely without trusting the client?
**Answer:** The client never declares a payment successful. Instead, the server creates a Razorpay Order ID. When payment completes, Razorpay generates a `razorpay_payment_id` and a cryptographic `razorpay_signature`. The backend recreates the HMAC-SHA256 signature using the server's private secret and validates that:
$$\text{HMAC-SHA256}(\text{order\_id} + "|" + \text{payment\_id}, \text{secret}) \equiv \text{signature}$$
Only when this equation holds does the server create the `Enrollment` record.
