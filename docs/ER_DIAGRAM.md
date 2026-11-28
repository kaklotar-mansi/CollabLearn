# CollabLearn - Entity Relationship Diagram

The following Mermaid diagram outlines the relational structure and key foreign keys across the 24 core Mongoose schemas.

```mermaid
erDiagram
    User ||--o{ Course : "instructs"
    User ||--o{ Enrollment : "enrolls in"
    User ||--o{ Progress : "tracks"
    User ||--o{ QuizAttempt : "submits"
    User ||--o{ Submission : "hands in"
    User ||--o{ Review : "writes"
    User ||--o{ Notification : "receives"
    User ||--o{ ChatMessage : "sends"
    User ||--o{ DoubtThread : "participates"
    User ||--o{ AIChat : "converses"
    User ||--o{ UserBadge : "earns"
    User ||--o{ Payment : "transacts"
    User ||--o{ Certificate : "awarded"
    User ||--o{ Bookmark : "creates"
    User ||--o{ Note : "writes"

    Course ||--o{ Section : "contains"
    Course ||--o{ Enrollment : "has"
    Course ||--o{ Review : "rated by"
    Course ||--o{ LiveSession : "schedules"
    Course ||--o{ Certificate : "issues"
    Course ||--o{ DoubtThread : "hosts"

    Section ||--o{ Lesson : "contains"
    Section ||--o{ Quiz : "evaluates"

    Lesson ||--o{ Progress : "tracked in"
    Lesson ||--o{ ContentChunk : "chunked for RAG"
    Lesson ||--o{ Bookmark : "tagged in"
    Lesson ||--o{ Note : "attached to"

    Quiz ||--o{ Question : "consists of"
    Quiz ||--o{ QuizAttempt : "attempted via"

    Assignment ||--o{ Submission : "receives"
    Course ||--o{ Assignment : "assigns"

    Badge ||--o{ UserBadge : "unlocked as"

    User {
        ObjectId _id PK
        string name
        string email
        string passwordHash
        string role "student | teacher | admin"
        string status "pending | active | suspended"
        string avatarUrl
        number xp
        number streakCount
        date lastActiveDate
    }

    Course {
        ObjectId _id PK
        ObjectId instructorId FK
        string title
        string slug
        string description
        string category
        string level "beginner | intermediate | advanced"
        string language
        string thumbnailUrl
        number price
        boolean isPublished
        number ratingAverage
        number ratingCount
    }

    Section {
        ObjectId _id PK
        ObjectId courseId FK
        string title
        number order
    }

    Lesson {
        ObjectId _id PK
        ObjectId sectionId FK
        ObjectId courseId FK
        string title
        string type "youtube | video | pdf | text"
        string youtubeVideoId
        string contentUrl
        string textContent
        number durationSeconds
        number order
    }

    Enrollment {
        ObjectId _id PK
        ObjectId userId FK
        ObjectId courseId FK
        date enrolledAt
        number completionPercentage
        boolean isCompleted
    }

    Quiz {
        ObjectId _id PK
        ObjectId courseId FK
        ObjectId sectionId FK
        string title
        number timeLimitMinutes
        number passingScorePercentage
        boolean isFinalExam
    }

    Question {
        ObjectId _id PK
        ObjectId quizId FK
        string questionText
        string type "single | multi | true_false"
        string[] options
        number[] correctOptionIndices
        string explanation
        number points
    }

    Payment {
        ObjectId _id PK
        ObjectId userId FK
        ObjectId courseId FK
        string razorpayOrderId
        string razorpayPaymentId
        string razorpaySignature
        number amount
        string currency
        string status "pending | captured | failed"
    }

    Certificate {
        ObjectId _id PK
        ObjectId userId FK
        ObjectId courseId FK
        string certificateCode UK
        string pdfUrl
        date issuedAt
    }
```

