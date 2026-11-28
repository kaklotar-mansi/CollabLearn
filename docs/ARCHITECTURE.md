# CollabLearn - System Architecture

## 1. High-Level Architecture

CollabLearn follows a decoupled monorepo architecture with a high-performance Express/Node.js backend powering RESTful APIs and real-time Socket.io/WebRTC connections, and a React 18 + Vite client rendering a responsive, accessible interface with zero AI-aesthetic clichés.

```mermaid
flowchart TD
    subgraph Client["Frontend Client (React 18 + Vite)"]
        UI[UI Layer: Fraunces + Inter, Tailwind CSS]
        Router[React Router v6 - Protected & Role-Based Routes]
        State[Zustand Stores & TanStack Query Caching]
        SocketClient[Socket.io Client & WebRTC Simple-Peer]
        RHF[React Hook Form + Zod Validation]
    end

    subgraph Gateway["Express HTTP & Real-time Server (Port 5000)"]
        Sec[Helmet, CORS, Rate Limiters, Cookie Parser]
        AuthMW[JWT Auth Middleware & RBAC Guard]
        RouterAPI[Express Router: /api/v1]
        SocketServer[Socket.io Gateway - Chat, Doubts, Notifications]
        WebRTCServer[WebRTC Signaling Channel - Live Classes]
    end

    subgraph Services["Core Application Services"]
        AuthSvc[Auth & Profile Service]
        CourseSvc[Course, Section & Lesson Service]
        QuizSvc[Quiz & Grading Engine]
        GamifySvc[Gamification & XP Service]
        AISvc[AI Doubt Solver & Quiz Generator]
        CertSvc[PDFKit Certificate Engine]
        PaymentSvc[Razorpay Payment Integration]
    end

    subgraph StorageLayer["Data & Persistence Layer"]
        MongoDB[(Local MongoDB / Atlas M0)]
        LocalUploads[Local /uploads & Document Store]
    end

    subgraph External["External Integrations"]
        Gemini[Google Gemini 1.5 / 2.0 Free Tier]
        Ollama[Ollama Local AI Fallback]
        YouTube[YouTube IFrame API & oEmbed]
        RazorpayGateway[Razorpay Test Gateway]
        SMTP[Nodemailer / Ethereal Dev SMTP]
    end

    UI --> Router
    Router --> State
    State --> RouterAPI
    SocketClient <--> SocketServer
    SocketClient <--> WebRTCServer

    RouterAPI --> Sec --> AuthMW
    AuthMW --> Services

    Services --> StorageLayer
    AISvc --> Gemini
    AISvc -.-> Ollama
    Services --> YouTube
    PaymentSvc --> RazorpayGateway
    AuthSvc --> SMTP
```

## 2. Server Architecture: Onion / Layered Pattern
The backend enforces a strict unidirectional dependency graph:
`Routes -> Middleware / Validators -> Controllers -> Services -> Models / DB`

1. **Routes (`/server/src/routes`)**: Define endpoints, HTTP methods, and attach validation and role middleware.
2. **Middleware (`/server/src/middleware`)**: JWT authentication, Role-Based Access Control (`requireRole`), Rate limiting, Zod schema validation, File upload (`multer`), and centralized error handling.
3. **Controllers (`/server/src/controllers`)**: Parse requests, extract validated inputs, orchestrate services, format standardized JSON responses `{ success: true, data: ... }`.
4. **Services (`/server/src/services`)**: Encapsulate pure business logic (e.g., auto-grading algorithms, XP calculation, PDF generation, Gemini prompt construction).
5. **Models (`/server/src/models`)**: Mongoose schemas with indexed fields, relational references, and validation rules.

## 3. Client Architecture
1. **Design Tokens**: Configured in `tailwind.config.ts` mapping directly to the CollabLearn Design System.
2. **TanStack Query**: Manages server state, caching, optimistic mutations, and automated invalidation.
3. **Zustand**: Manages lightweight client state (auth user profile, dark/light theme, active audio/video settings in live class).
4. **Socket Connection**: Reconnection-safe singleton managing real-time notifications, typing events, and live room states.

