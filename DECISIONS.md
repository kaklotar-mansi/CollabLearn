# CollabLearn - Architectural & Implementation Decisions

This document records key technical, architectural, and design decisions made throughout the development of CollabLearn.

## Phase 1: Environment & Setup Decisions

### Decision 1: Windows Execution & NPM Scripts
- **Finding**: On Windows PowerShell, running raw `npm` triggers PowerShell execution policy restrictions (`npm.ps1 cannot be loaded`).
- **Decision**: In PowerShell CLI invocations, use `npm.cmd` / `npx.cmd`. In `package.json` scripts, standard `npm` calls are invoked within npm's own subshell and work cross-platform. Use cross-platform utilities (`cross-env`, `concurrently`, `rimraf`) for all root and package scripts so they run smoothly on Windows, macOS, and Linux without bash dependencies.

### Decision 2: Monorepo Architecture
- **Structure**:
  - `/client`: React 18, Vite, TypeScript, Tailwind CSS, TanStack Query, Zustand, React Router, React Hook Form, Zod, Lucide icons, Recharts.
  - `/server`: Node.js, Express, TypeScript, Mongoose, Socket.io, Zod, JWT, Nodemailer, Tesseract.js, pdfkit, pdf-parse.
  - `/docs`: Architecture, ER Diagram, Design System, API specifications, Content Sources.
- **Root Scripts**: Standardize `npm run dev` to start both client and server concurrently, with individual `npm run dev:client` and `npm run dev:server`, `npm run build`, `npm run seed`, `npm test`.

### Decision 3: Database & Ports
- **Client Port**: `5173` (Vite dev server)
- **Server Port**: `5000` (Express API + Socket.io)
- **Local MongoDB**: `mongodb://127.0.0.1:27017/collablearn` (test db: `mongodb://127.0.0.1:27017/collablearn_test`)
- **Strict Validation**: Zod-based environment variable validation at backend startup with clear crash-on-missing error reporting.

### Decision 4: Design System Fidelity
- **Palette**: Strict implementation of `#FAF8F4` (background), `#FFFFFF` (surface), `#1B1B1F` (ink/text), `#6B6B73` (muted), `#E6E2DA` (border), `#1F4D3A` (primary deep green), `#E8A33D` (accent amber), `#B3261E` (danger).
- **Typography**: Fraunces (serif for display & headings) and Inter (body).
- **No AI Aesthetic Tropes**: Zero generic purple/cyan glowing blobs, zero emojis in place of icons (using Lucide-react), restrained 6-8px border radii, 1px borders, asymmetric editorial typography and layout hierarchy.

### Decision 5: MongoDB Local Environment & Server Connection
- **Finding**: Node is v26.3.0 and npm is 11.16.0. MongoDB 8.3 was detected on `D:\MongoDB\MongoDB\Server\8.3\bin\mongod.exe` with database directory at `D:\MongoDB\data`. When testing localhost:27017, the port is currently not active because the mongod process/service is not started.
- **Action**: Provide clear startup instructions for the user (`"D:\MongoDB\MongoDB\Server\8.3\bin\mongod.exe" --dbpath "D:\MongoDB\data"` or Windows Service start). Additionally, in backend database connection code, provide helpful diagnostic logs and retry logic, and support test suites using mock/in-memory or local test database `collablearn_test`.



## Phase 2 to Phase 11 Architectural & Design Decisions

### Decision 6: Role-Based Access Control & Faculty Approval Workflow
- **Rules**: Students sign up with immediate `active` status. Teachers sign up with `pending` status awaiting verification by an administrator. Administrators can approve or suspend teacher accounts via `/api/v1/admin/teachers/:id/status`.
- **Enforcement**: Middleware `authenticate` checks JWT session, and `requireRole(...)` verifies authorization before executing controllers.

### Decision 7: Anti-Cheat Quiz Engine & Auto-Grading
- **Redaction**: When a student fetches `/quizzes/:id/take`, `correctOptionIndices` and `explanation` are explicitly excluded from the response payload.
- **Grading**: Submissions are strictly verified on the backend by matching sorted index arrays. Explanations and answer solutions are returned only in the post-submission evaluation payload.

### Decision 8: Real Course Content & Video Embedding
- **No Dummy Data**: 8 comprehensive, real-world curricula covering Full-Stack Web Development, Modern Python, DSA in Java, Relational DB & SQL, OS & Architecture, Machine Learning, Technical Aptitude, and UI/UX Design Systems.
- **Video Player**: Public, embeddable YouTube lecture videos from verified educational channels (freeCodeCamp, MIT OpenCourseWare, CS50, Traversy Media) embedded using the YouTube IFrame API with position saving and resume timestamps.

### Decision 9: Dual-Engine AI Suite (Gemini + Local Ollama)
- **Primary**: Google Gemini 1.5 Flash for high-speed, cost-free generative reasoning.
- **Offline / Local Fallback**: Seamless automatic fallback to local Ollama (`http://localhost:11434/api/generate`) with `llama3` if cloud credentials or quota limits are reached.
- **Multilingual Support**: Language selector supporting English (`en`), Hindi (`hi`), and Gujarati (`gu`) for all AI doubt resolutions and summaries.

### Decision 10: RAG Chunking and OCR Vision Pipeline
- **RAG**: Course notes and transcripts are segmented into 500-token chunks with 50-token semantic overlap, stored in `ContentChunk`, and queried for context before synthesizing answers.
- **OCR Vision**: Problem images uploaded by students are parsed on the backend using `tesseract.js` neural OCR, extracting equation and problem text before dispatching to the AI solver.

### Decision 11: WebRTC Live Classrooms & Full-Duplex Signaling
- **Signaling**: Socket.io coordinates SDP offers, SDP answers, and ICE candidate exchange via Google public STUN servers (`stun:stun.l.google.com:19302`).
- **Media**: Peer-to-peer browser audio, video, screen-sharing, raising hands, and in-room chat.

### Decision 12: Gamification Telemetry & Daily Streaks
- **XP**: Awarded on registration (10 XP), quiz passes (25 XP), course completions (100 XP), and daily active check-ins (10 XP).
- **Streaks**: Evaluated on active timestamps—resets if last activity is > 48 hours ago, increments if last activity was on previous calendar day.
- **Badges**: 5 milestones (`first-enrollment`, `first-quiz-pass`, `five-day-streak`, `first-course-complete`, `perfect-score`).

### Decision 13: Deterministic PDFKit Vector Certificate Rendering
- **Format**: Landscape A4 (841.89 x 595.28 pt) generated server-side using `PDFKit`.
- **Styling**: Brand-aligned forest green border (`#1F4D3A`), amber vector seals (`#E8A33D`), recipient names, instructor signatures, and cryptographic verification identifier (`CL-YYYY-XXXX`).
- **Public Verification**: Accessible to anyone via `/verify/:code`, providing tamper-evident credential verification.

### Decision 14: Razorpay Test Mode & Cryptographic HMAC Verification
- **Payment Lifecycle**: Orders are created via `/payments/order`. Test signatures are verified using HMAC-SHA256 (`crypto.createHmac('sha256', secret)`).
- **Graceful Sandbox**: Simulated sandbox payment mode is supported so complete end-to-end checkout works without needing external bank accounts or paid API keys.

### Decision 15: Error Boundaries & Platform Polish
- **Stability**: React `ErrorBoundary` wraps the entire application, preventing single-component exceptions from crashing the UI.
- **Notifications**: Lightweight Zustand toast store (`useToastStore`) provides auto-dismissing notifications without external bloated dependencies.
