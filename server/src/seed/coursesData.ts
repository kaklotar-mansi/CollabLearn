import { SeedCourse } from './seedData.js';

export const COURSES_DATA: SeedCourse[] = [
  // 1. Full-Stack Web Development
  {
    title: 'Full-Stack Web Development with React & Node.js',
    category: 'Web Development',
    level: 'intermediate',
    language: 'English',
    price: 0,
    description:
      'A comprehensive, production-grade guide to architecting modern web applications. Master semantic HTML, modern asynchronous JavaScript, React 18 component design, Node.js RESTful APIs, and MongoDB database modeling.',
    thumbnailUrl: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=800&q=80',
    outcomes: [
      'Architect robust single-page applications using React 18 and TypeScript',
      'Build secure REST APIs using Node.js, Express, and JWT authentication in httpOnly cookies',
      'Model relational documents with Mongoose and manage complex MongoDB aggregations',
      'Implement real-time bidirectional communication with Socket.io',
    ],
    prerequisites: [
      'Basic familiarity with programming logic and command-line interfaces',
      'A code editor such as VS Code installed locally',
    ],
    instructorEmail: 'marcus.chen@collablearn.local',
    sections: [
      {
        title: 'Foundations of Modern Web Architecture',
        lessons: [
          {
            title: 'HTML5 Semantics, DOM Tree & Accessible Markup',
            type: 'youtube',
            youtubeVideoId: 'bMknfKXIFA8',
            durationSeconds: 1800,
            isFreePreview: true,
            textContent: `The Document Object Model (DOM) is an object-oriented structural representation of an HTML document created by the browser rendering engine. Understanding how elements map directly into hierarchical DOM nodes is essential for frontend performance.

Semantic HTML elements like <header>, <nav>, <main>, <section>, <article>, and <footer> communicate the meaning and structure of the document to search engine crawlers, screen readers, and assistive technologies without requiring excessive generic div elements. When authoring forms, ensuring explicit label associations via the for/id attributes and aria attributes guarantees WCAG AA accessibility compliance.

In modern single page applications, React manipulates a virtual representation of this DOM to batch mutations and minimize expensive browser reflows and repaints.`,
          },
          {
            title: 'Modern Asynchronous JavaScript & Event Loop',
            type: 'youtube',
            youtubeVideoId: 'PkZNo7MFNFg',
            durationSeconds: 2400,
            textContent: `JavaScript operates as a single-threaded runtime relying on an asynchronous, non-blocking event loop mechanism to handle concurrent I/O operations without stalling the execution thread.

The call stack executes synchronous frames sequentially. When asynchronous APIs (such as fetch, setTimeout, or filesystem handlers) are invoked, their callbacks or resolution handlers are deferred to either the Macrotask Queue or the higher-priority Microtask Queue (where Promises and queueMicrotask execute).

Understanding the subtle distinction between the event loop tick, microtask drain, and animation render frame passes allows developers to prevent UI freezes and race conditions when synchronizing server state.`,
          },
        ],
        quiz: {
          title: 'Web Architecture & JS Runtime Assessment',
          description: 'Evaluate your understanding of semantic markup and the asynchronous event loop.',
          timeLimitMinutes: 15,
          passingScorePercentage: 70,
          questions: [
            {
              questionText: 'Which queue in the JavaScript runtime has priority execution over the macrotask queue?',
              type: 'single',
              options: ['Rendering Queue', 'Microtask Queue', 'Timer Task Queue', 'I/O Polling Queue'],
              correctOptionIndices: [1],
              explanation: 'Microtasks (Promises, process.nextTick) are drained completely before the event loop advances to the next macrotask.',
              points: 10,
            },
            {
              questionText: 'Which HTML elements convey semantic document hierarchy to screen readers? (Select all that apply)',
              type: 'multi',
              options: ['<article>', '<div class="article">', '<nav>', '<main>'],
              correctOptionIndices: [0, 2, 3],
              explanation: '<article>, <nav>, and <main> are HTML5 semantic landmark elements recognized by assistive technology.',
              points: 10,
            },
            {
              questionText: 'JavaScript execution on the main thread is multi-threaded by default.',
              type: 'true_false',
              options: ['True', 'False'],
              correctOptionIndices: [1],
              explanation: 'JavaScript has a single-threaded call stack, leveraging the asynchronous event loop for non-blocking I/O.',
              points: 10,
            },
          ],
        },
      },
      {
        title: 'Client-Side Engineering with React 18',
        lessons: [
          {
            title: 'Declarative State & Component Lifecycle in React',
            type: 'youtube',
            youtubeVideoId: 'b9eMGE7QtTk',
            durationSeconds: 3200,
            textContent: `React replaces imperative DOM manipulation with a declarative component model where UI is rendered as a pure function of application state.

With the introduction of Hooks, functional components manage internal state using useState, manage side effects using useEffect, and optimize rendering boundaries using useMemo and useCallback. React 18 brings Concurrent Mode and automatic batching, enabling transitions that preserve input responsiveness even during heavy re-renders.

State lifting and separation of presentational versus container components ensure a predictable unidirectional data flow across your application hierarchy.`,
          },
        ],
        quiz: {
          title: 'React 18 State Management Quiz',
          description: 'Test your grasp of React hooks, reconciler passes, and unidirectional state flows.',
          timeLimitMinutes: 10,
          passingScorePercentage: 70,
          questions: [
            {
              questionText: 'What is the primary benefit of React 18 automatic batching?',
              type: 'single',
              options: [
                'It groups state updates from promises, timeouts, and native handlers into a single render pass.',
                'It runs component render functions on Web Workers.',
                'It eliminates the need for useEffect.',
                'It automatically compiles TypeScript to WebAssembly.',
              ],
              correctOptionIndices: [0],
              explanation: 'Automatic batching in React 18 groups multiple state updates regardless of origin to minimize redundant re-renders.',
              points: 10,
            },
          ],
        },
      },
      {
        title: 'Backend Services with Express & Node.js',
        lessons: [
          {
            title: 'RESTful API Design, Middleware & JWT Security',
            type: 'youtube',
            youtubeVideoId: 'Oe421EPjeBE',
            durationSeconds: 3600,
            textContent: `A robust RESTful API enforces uniform resource identifiers, stateless request processing, and strict HTTP method semantics (GET, POST, PUT, PATCH, DELETE).

Express middleware functions execute in a sequential pipeline, intercepting request and response cycles to handle authentication, CORS policy verification, JSON body parsing, and input sanitization before controllers process business logic.

Storing JSON Web Tokens (JWT) in httpOnly cookies prevents Cross-Site Scripting (XSS) credential theft, while rotating refresh tokens ensures session longevity without sacrificing token revocation capabilities.`,
          },
          {
            title: 'End-to-End MERN Integration & Deployment',
            type: 'youtube',
            youtubeVideoId: '7CqJlxBYj-M',
            durationSeconds: 3800,
            textContent: `Deploying a full-stack system requires decoupling client bundle distribution from server process orchestration.

By serving static production assets through a CDN or Vite preview server and proxying API calls to an Express backend running behind a reverse proxy, developers achieve independent scaling, automated CI/CD pipelines, and minimal latency for global end users.`,
          },
        ],
        quiz: {
          title: 'Backend Architecture & API Security',
          description: 'Verify your understanding of Express middleware and secure token management.',
          timeLimitMinutes: 15,
          passingScorePercentage: 70,
          questions: [
            {
              questionText: 'Why should JWT refresh tokens be stored in httpOnly cookies rather than localStorage?',
              type: 'single',
              options: [
                'httpOnly cookies cannot be accessed by client-side JavaScript, protecting them from XSS attacks.',
                'localStorage has a 100 byte size limit.',
                'Cookies automatically encrypt payloads using RSA 4096-bit keys.',
                'Browsers do not support localStorage in production mode.',
              ],
              correctOptionIndices: [0],
              explanation: 'The httpOnly flag prevents malicious JavaScript injected via XSS from reading the cookie value.',
              points: 10,
            },
          ],
        },
      },
    ],
    finalQuiz: {
      title: 'Full-Stack Web Engineering Comprehensive Exam',
      description: 'The final examination testing your mastery of end-to-end full-stack architectures.',
      timeLimitMinutes: 20,
      passingScorePercentage: 75,
      questions: [
        {
          questionText: 'What HTTP status code represents successful resource creation in a RESTful API?',
          type: 'single',
          options: ['200 OK', '201 Created', '204 No Content', '304 Not Modified'],
          correctOptionIndices: [1],
          explanation: 'HTTP 201 Created signifies that the request succeeded and resulted in a new resource being created.',
          points: 15,
        },
        {
          questionText: 'In React, what is the key rule regarding Hook invocations?',
          type: 'single',
          options: [
            'Hooks must only be called at the top level of React function components or custom hooks.',
            'Hooks must be declared inside conditional blocks.',
            'Hooks can only be used inside class render methods.',
            'Hooks must always return a JSX element.',
          ],
          correctOptionIndices: [0],
          explanation: 'Hooks must always be called at the top level to ensure they execute in the identical order on every render pass.',
          points: 15,
        },
      ],
    },
    assignment: {
      title: 'Full-Stack User Authentication System with Token Rotation',
      description:
        'Construct a complete Express and React authentication pipeline. Implement user registration, bcrypt password hashing, access and refresh token issuance in httpOnly cookies, and a protected dashboard route in React. Submit your repository link or zip archive.',
      maxPoints: 100,
    },
  },

  // 2. Modern Python Programming
  {
    title: 'Modern Python Programming & Systems Automation',
    category: 'Programming',
    level: 'beginner',
    language: 'English',
    price: 0,
    description:
      'Learn idiomatic Python 3 from computational basics to advanced object-oriented architectures, file operations, web scraping, and automated operational scripts.',
    thumbnailUrl: 'https://images.unsplash.com/photo-1526379095098-d400fd0bf935?w=800&q=80',
    outcomes: [
      'Write clean, idiomatic Python adhering to PEP 8 standards',
      'Leverage object-oriented design patterns, dunder methods, and inheritance',
      'Manage isolated dependencies with virtual environments and pip',
      'Automate system tasks, text parsing, and data harvesting with Beautiful Soup',
    ],
    prerequisites: ['Basic operating system navigation and terminal proficiency'],
    instructorEmail: 'elena.rostova@collablearn.local',
    sections: [
      {
        title: 'Core Python Syntax & Data Structures',
        lessons: [
          {
            title: 'Control Flow, Functions & Data Structures',
            type: 'youtube',
            youtubeVideoId: 'rfscVS0vtbw',
            durationSeconds: 2700,
            isFreePreview: true,
            textContent: `Python balances high-level readability with expressive computational constructs. Dynamic typing and memory management via reference counting and cyclic garbage collection free developers from manual allocations.

Key built-in data structures—lists (mutable ordered arrays), tuples (immutable sequences), dictionaries (hash tables with O(1) average lookup), and sets (hash-based unique collections)—provide the algorithmic backbone for data manipulation.

Writing clean functions with type hints, default arguments, and *args / **kwargs enables flexible, self-documenting libraries.`,
          },
        ],
        quiz: {
          title: 'Python Fundamentals Evaluation',
          description: 'Assess foundational syntax and data structure characteristics.',
          timeLimitMinutes: 10,
          passingScorePercentage: 70,
          questions: [
            {
              questionText: 'Which of the following Python data structures is immutable?',
              type: 'single',
              options: ['List', 'Dictionary', 'Tuple', 'Set'],
              correctOptionIndices: [2],
              explanation: 'Tuples cannot be modified after instantiation, unlike lists, dictionaries, and sets.',
              points: 10,
            },
          ],
        },
      },
      {
        title: 'Object-Oriented Architecture & Automation',
        lessons: [
          {
            title: 'Classes, Dunder Methods & Encapsulation',
            type: 'youtube',
            youtubeVideoId: 'YYXdXT2l-Gg',
            durationSeconds: 2100,
            textContent: `Python implements object-oriented programming through classes where every entity is first-class object.

Dunder (double underscore) methods like __init__, __str__, and __repr__ allow custom classes to integrate seamlessly with native Python operations like string formatting, length calculation, and iteration. Class methods (@classmethod) and static methods (@staticmethod) clarify architectural intent.`,
          },
          {
            title: 'I/O Operations & Web Scraping with Beautiful Soup',
            type: 'youtube',
            youtubeVideoId: '1X_2ETVp3vA',
            durationSeconds: 2600,
            textContent: `Automating external interactions involves contextual file management (using with open(...) as f:) to guarantee descriptor cleanup even upon exceptions.

When harvesting information from web applications, Beautiful Soup parses markup into a navigable tree structure, allowing targeted querying via CSS selectors and attribute lookups.`,
          },
        ],
        quiz: {
          title: 'OOP & Automation Quiz',
          description: 'Evaluate mastery of Python classes and I/O pipelines.',
          timeLimitMinutes: 10,
          passingScorePercentage: 70,
          questions: [
            {
              questionText: 'What is the purpose of the "with" statement when handling files in Python?',
              type: 'single',
              options: [
                'It acts as a context manager that automatically closes the file when execution exits the block.',
                'It speeds up file reading using GPU threading.',
                'It converts binary files into JSON strings automatically.',
                'It bypasses operating system filesystem permissions.',
              ],
              correctOptionIndices: [0],
              explanation: 'Context managers implement __enter__ and __exit__ to ensure resources are reliably closed.',
              points: 10,
            },
          ],
        },
      },
    ],
    finalQuiz: {
      title: 'Python Systems Final Examination',
      description: 'Comprehensive evaluation of idiomatic Python engineering.',
      timeLimitMinutes: 15,
      passingScorePercentage: 75,
      questions: [
        {
          questionText: 'In Python, what is the time complexity of looking up a key in a dictionary on average?',
          type: 'single',
          options: ['O(1)', 'O(n)', 'O(log n)', 'O(n^2)'],
          correctOptionIndices: [0],
          explanation: 'Python dictionaries are implemented as hash tables, yielding O(1) average time complexity for lookups.',
          points: 15,
        },
      ],
    },
    assignment: {
      title: 'Automated Log Parsing and Alerting Engine',
      description:
        'Write a Python script that monitors an Apache/Nginx web server access log, parses IP addresses, status codes, and latency spikes using regular expressions, and exports a structured summary report in JSON format.',
      maxPoints: 100,
    },
  },

  // 3. Data Structures & Algorithms
  {
    title: 'Data Structures & Algorithms in Java',
    category: 'Computer Science',
    level: 'intermediate',
    language: 'English',
    price: 499,
    description:
      'Rigorous study of computational complexity, linear collections, dynamic data structures, recursion, binary search trees, heap priority queues, and graph traversal algorithms.',
    thumbnailUrl: 'https://images.unsplash.com/photo-1516116211227-bbc0c25a7251?w=800&q=80',
    outcomes: [
      'Analyze asymptotic time and space complexity with Big-O notation',
      'Implement linked lists, double-ended queues, and hash maps from scratch',
      'Construct recursive divide-and-conquer and dynamic programming solutions',
      'Traverse graphs using Breadth-First and Depth-First Search',
    ],
    prerequisites: ['Basic Java or C++ object-oriented syntax understanding'],
    instructorEmail: 'prof.vikram@collablearn.local',
    sections: [
      {
        title: 'Asymptotic Analysis & Linear Structures',
        lessons: [
          {
            title: 'Asymptotic Complexity: Big O, Omega & Theta',
            type: 'youtube',
            youtubeVideoId: 'lusSt9eHwQ8',
            durationSeconds: 2200,
            isFreePreview: true,
            textContent: `Asymptotic analysis quantifies algorithm efficiency as input sizes grow toward infinity, abstracting away hardware differences and compiler variations.

Big-O (O) defines the mathematical upper bound or worst-case performance guarantee, Big-Omega (Ω) defines the lower bound, and Big-Theta (Θ) characterizes tight bounds where upper and lower constraints coincide. Identifying whether an algorithm runs in logarithmic O(log n), linear O(n), linearithmic O(n log n), or quadratic O(n²) time determines its viability in high-throughput enterprise systems.`,
          },
          {
            title: 'Dynamic Arrays & Singly Linked Lists',
            type: 'youtube',
            youtubeVideoId: '58Ybpjvdc5Y',
            durationSeconds: 2800,
            textContent: `Arrays provide contiguous memory allocation with O(1) random index access but suffer from expensive O(n) arbitrary insertions and resizes.

Linked lists decouple logical sequence from physical memory contiguity by linking node structures via pointers or references. While random access degrades to O(n), insertions and deletions at known pointers execute in O(1) time without memory reallocation penalties.`,
          },
        ],
        quiz: {
          title: 'Complexity & Linear Data Structures Test',
          description: 'Evaluate Big-O intuition and node reference mechanics.',
          timeLimitMinutes: 15,
          passingScorePercentage: 70,
          questions: [
            {
              questionText: 'What is the worst-case time complexity of searching for an element in an unsorted singly linked list of size n?',
              type: 'single',
              options: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'],
              correctOptionIndices: [2],
              explanation: 'In an unsorted linked list, every node must be inspected sequentially from the head, resulting in O(n) complexity.',
              points: 10,
            },
          ],
        },
      },
      {
        title: 'Hierarchical & Tree Structures',
        lessons: [
          {
            title: 'Binary Search Trees & Traversal Strategies',
            type: 'youtube',
            youtubeVideoId: 'qH6yxkw0u78',
            durationSeconds: 3100,
            textContent: `A Binary Search Tree (BST) maintains the invariant that for every node, all keys in its left subtree are strictly smaller, and all keys in its right subtree are strictly greater.

Balanced BSTs guarantee O(log n) search, insertion, and deletion. In-order traversal yields keys in non-decreasing order, pre-order enables tree serialization, and post-order is utilized for bottom-up node destruction and evaluation.`,
          },
        ],
        quiz: {
          title: 'Tree Data Structures Quiz',
          description: 'Evaluate tree invariants, traversals, and balance factors.',
          timeLimitMinutes: 10,
          passingScorePercentage: 70,
          questions: [
            {
              questionText: 'Which traversal of a Binary Search Tree produces elements in sorted order?',
              type: 'single',
              options: ['Pre-order', 'In-order', 'Post-order', 'Level-order'],
              correctOptionIndices: [1],
              explanation: 'In-order traversal visits (Left, Root, Right), visiting BST keys in ascending order.',
              points: 10,
            },
          ],
        },
      },
    ],
    finalQuiz: {
      title: 'Data Structures & Algorithms Comprehensive Battery',
      description: 'Rigorous algorithmic problem solving and structural validation.',
      timeLimitMinutes: 20,
      passingScorePercentage: 75,
      questions: [
        {
          questionText: 'Which algorithm is optimal for finding the shortest path in an unweighted graph?',
          type: 'single',
          options: ['Breadth-First Search (BFS)', 'Depth-First Search (DFS)', 'Prim’s Algorithm', 'Kruskal’s Algorithm'],
          correctOptionIndices: [0],
          explanation: 'BFS explores nodes layer by layer, guaranteeing the minimal path length in unweighted graphs.',
          points: 15,
        },
      ],
    },
    assignment: {
      title: 'Balanced Binary Search Tree and LRU Cache Implementation',
      description:
        'Implement an eviction-safe Least Recently Used (LRU) Cache in Java using a custom Doubly Linked List and a HashMap. Ensure get and put operations complete with strict O(1) time complexity.',
      maxPoints: 100,
    },
  },

  // 4. Relational Database Design & SQL
  {
    title: 'Relational Database Design & High-Performance SQL',
    category: 'Data Science',
    level: 'intermediate',
    language: 'English',
    price: 0,
    description:
      'Master schema design, Boyce-Codd Normal Form, relational algebra, B-Tree and Hash indexing strategies, execution plans, and ACID transaction concurrency.',
    thumbnailUrl: 'https://images.unsplash.com/photo-1544383835-bda2bc66a55d?w=800&q=80',
    outcomes: [
      'Normalize relational schemas up to 3NF and BCNF to prevent anomalies',
      'Craft complex analytic SQL queries utilizing window functions and CTEs',
      'Optimize query execution using EXPLAIN plans and composite B-Tree indexes',
      'Prevent transaction isolation anomalies like dirty reads and phantom reads',
    ],
    prerequisites: ['Basic comprehension of relational tables and keys'],
    instructorEmail: 'prof.vikram@collablearn.local',
    sections: [
      {
        title: 'Normalization & Schema Modeling',
        lessons: [
          {
            title: 'Database Normalization: 1NF to BCNF',
            type: 'youtube',
            youtubeVideoId: '7S_tz1z_5bA',
            durationSeconds: 2500,
            isFreePreview: true,
            textContent: `Normalization systematically eliminates data redundancy and prevents insertion, update, and deletion anomalies.

First Normal Form (1NF) enforces atomic column values. Second Normal Form (2NF) eliminates partial functional dependencies on composite primary keys. Third Normal Form (3NF) removes transitive dependencies. Boyce-Codd Normal Form (BCNF) strengthens 3NF by requiring every determinant to be a superkey.

Balancing normalization with targeted denormalization is an essential engineering trade-off for high-throughput read systems.`,
          },
        ],
        quiz: {
          title: 'Database Normalization Test',
          description: 'Assess schema modeling and functional dependency decomposition.',
          timeLimitMinutes: 10,
          passingScorePercentage: 70,
          questions: [
            {
              questionText: 'A relation is in 3NF if it is in 2NF and has no:',
              type: 'single',
              options: ['Composite keys', 'Transitive functional dependencies', 'Foreign keys', 'Null values'],
              correctOptionIndices: [1],
              explanation: 'Third Normal Form requires eliminating all transitive dependencies where non-key attributes depend on other non-key attributes.',
              points: 10,
            },
          ],
        },
      },
      {
        title: 'Query Optimization & Transaction Mechanics',
        lessons: [
          {
            title: 'B-Tree Indexes & Query Execution Plans',
            type: 'youtube',
            youtubeVideoId: 'BHwzDmx6v74',
            durationSeconds: 2900,
            textContent: `Indexes speed up row retrieval at the cost of additional write overhead and storage footprint.

Most relational engines leverage self-balancing B+ Trees where leaf nodes form a linked sequence, supporting both O(log n) point queries and high-speed range scans. Using EXPLAIN reveals whether an engine performs an efficient Index Seek versus an expensive sequential Table Scan.`,
          },
        ],
        quiz: {
          title: 'Indexes & Query Optimization Assessment',
          description: 'Verify your understanding of index traversal and query execution.',
          timeLimitMinutes: 10,
          passingScorePercentage: 70,
          questions: [
            {
              questionText: 'What type of index stores table rows directly in its leaf nodes in sorted key order?',
              type: 'single',
              options: ['Non-clustered Index', 'Clustered Index', 'Bitmap Index', 'Hash Index'],
              correctOptionIndices: [1],
              explanation: 'A clustered index dictates the physical sorting order of rows on disk.',
              points: 10,
            },
          ],
        },
      },
    ],
    finalQuiz: {
      title: 'Database Systems Comprehensive Exam',
      description: 'Final examination in relational design and SQL performance.',
      timeLimitMinutes: 15,
      passingScorePercentage: 75,
      questions: [
        {
          questionText: 'Which ACID property guarantees that all operations in a transaction succeed or all fail together?',
          type: 'single',
          options: ['Atomicity', 'Consistency', 'Isolation', 'Durability'],
          correctOptionIndices: [0],
          explanation: 'Atomicity ensures all-or-nothing execution of database transactions.',
          points: 15,
        },
      ],
    },
    assignment: {
      title: 'E-Commerce Schema Design and Index Optimization',
      description:
        'Design a 3NF relational schema for an e-commerce platform including customers, orders, order items, inventory, and payment ledgers. Write queries utilizing window functions to calculate 30-day moving sales averages.',
      maxPoints: 100,
    },
  },

  // 5. Operating Systems & Computer Architecture
  {
    title: 'Computer Systems Architecture & Operating Systems',
    category: 'Computer Science',
    level: 'advanced',
    language: 'English',
    price: 999,
    description:
      'Explore computing from transistors to kernel routines: CPU instruction cycles, memory hierarchies, virtual memory paging, multithreaded synchronization, and socket network stacks.',
    thumbnailUrl: 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=800&q=80',
    outcomes: [
      'Explain CPU instruction pipeline stages, hazards, and branch prediction',
      'Understand how the MMU maps virtual memory addresses via page tables and TLBs',
      'Identify race conditions and implement semaphores and mutexes to prevent deadlocks',
      'Trace packet encapsulation through the OS TCP/IP socket buffer subsystem',
    ],
    prerequisites: ['Foundational C programming and assembly concepts'],
    instructorEmail: 'prof.vikram@collablearn.local',
    sections: [
      {
        title: 'CPU Architecture & Memory Management',
        lessons: [
          {
            title: 'Memory Hierarchies, Pointers & CPU Cycles',
            type: 'youtube',
            youtubeVideoId: 'zNZXn5r1vH0',
            durationSeconds: 3400,
            isFreePreview: true,
            textContent: `Computer architecture bridges software abstractions and physical silicon. The Von Neumann architecture coordinates an arithmetic logic unit, register files, and unified memory.

Modern CPUs utilize hierarchical caching (L1, L2, L3) to bridge the latency disparity between sub-nanosecond processor clock cycles and main RAM access times. Pointers represent direct addresses within a process's virtual address space, manipulated safely via strict offset arithmetic.`,
          },
          {
            title: 'Virtual Memory, MMU & Page Tables',
            type: 'youtube',
            youtubeVideoId: '26QPDBe-NB8',
            durationSeconds: 2700,
            textContent: `Virtual memory provides hardware-enforced memory isolation across processes. Each process operates under the illusion of a contiguous, private address space.

The Memory Management Unit (MMU) translates virtual addresses to physical frames using hierarchical page tables, caching hot translations in a Translation Lookaside Buffer (TLB). Page faults trigger kernel trap handlers to swap missing frames from disk storage into memory.`,
          },
        ],
        quiz: {
          title: 'Computer Systems Architecture Quiz',
          description: 'Assess memory mapping and caching principles.',
          timeLimitMinutes: 10,
          passingScorePercentage: 70,
          questions: [
            {
              questionText: 'What hardware component accelerates virtual-to-physical address translation?',
              type: 'single',
              options: ['ALU', 'Translation Lookaside Buffer (TLB)', 'Instruction Register', 'PCIe Bus'],
              correctOptionIndices: [1],
              explanation: 'The TLB is a high-speed associative hardware cache specifically designed for address translations.',
              points: 10,
            },
          ],
        },
      },
    ],
    finalQuiz: {
      title: 'Operating Systems & Architecture Final Exam',
      description: 'Comprehensive evaluation of low-level systems engineering.',
      timeLimitMinutes: 15,
      passingScorePercentage: 75,
      questions: [
        {
          questionText: 'Which condition is NOT required for a deadlock to occur?',
          type: 'single',
          options: ['Mutual Exclusion', 'Hold and Wait', 'Preemption Allowed', 'Circular Wait'],
          correctOptionIndices: [2],
          explanation: 'No preemption is a prerequisite for deadlock. Allowing preemption breaks deadlocks.',
          points: 15,
        },
      ],
    },
    assignment: {
      title: 'Multithreaded Producer-Consumer Queue in C',
      description:
        'Implement a thread-safe circular buffer in C utilizing POSIX pthread mutexes and condition variables. Demonstrate safe synchronization under intense contention without deadlocks or buffer overruns.',
      maxPoints: 100,
    },
  },

  // 6. Machine Learning Foundations
  {
    title: 'Machine Learning Foundations with Python & Scikit-Learn',
    category: 'Data Science',
    level: 'intermediate',
    language: 'English',
    price: 0,
    description:
      'A practical mathematical and coding journey through regression, classification, cross-validation, regularization, decision trees, random forests, and deep learning intuitions.',
    thumbnailUrl: 'https://images.unsplash.com/photo-1507146426996-ef05306b995a?w=800&q=80',
    outcomes: [
      'Formulate machine learning tasks into regression, classification, and clustering paradigms',
      'Optimize models using gradient descent, Ridge, and Lasso regularization',
      'Evaluate model performance using Precision, Recall, F1 score, and ROC-AUC',
      'Implement pipelines with Scikit-Learn for feature scaling and cross-validation',
    ],
    prerequisites: ['Basic Python proficiency and foundational linear algebra'],
    instructorEmail: 'elena.rostova@collablearn.local',
    sections: [
      {
        title: 'Supervised Learning & Statistical Modeling',
        lessons: [
          {
            title: 'Linear Regression, Cost Functions & Gradient Descent',
            type: 'youtube',
            youtubeVideoId: 'PaFPbb66DxQ',
            durationSeconds: 2400,
            isFreePreview: true,
            textContent: `Supervised learning seeks a function that maps input feature vectors to continuous or discrete target labels.

In linear regression, the objective is to minimize the Mean Squared Error (MSE) cost function across parameter weights. Gradient descent iteratively computes the partial derivatives of the cost surface with respect to parameters, updating weights against the gradient vector to find the global minimum.`,
          },
          {
            title: 'Logistic Regression & Decision Boundaries',
            type: 'youtube',
            youtubeVideoId: 'yIYKR4sgzI8',
            durationSeconds: 2300,
            textContent: `Logistic regression adapts regression principles to binary classification by piping linear combinations of features through the non-linear Sigmoid activation function.

This produces calibrated probability outputs bounded between 0 and 1, optimized via Cross-Entropy (Log Loss) cost functions.`,
          },
        ],
        quiz: {
          title: 'Supervised Learning Fundamentals',
          description: 'Assess understanding of cost optimization and classification metrics.',
          timeLimitMinutes: 10,
          passingScorePercentage: 70,
          questions: [
            {
              questionText: 'What activation function bounds linear outputs between 0 and 1 for binary classification?',
              type: 'single',
              options: ['ReLU', 'Sigmoid', 'Softmax', 'Tanh'],
              correctOptionIndices: [1],
              explanation: 'The Sigmoid function maps real-valued numbers into probabilities in the interval (0, 1).',
              points: 10,
            },
          ],
        },
      },
    ],
    finalQuiz: {
      title: 'Machine Learning Foundations Final Exam',
      description: 'Comprehensive evaluation of statistical machine learning algorithms.',
      timeLimitMinutes: 15,
      passingScorePercentage: 75,
      questions: [
        {
          questionText: 'What is the primary purpose of L2 regularization (Ridge) in regression?',
          type: 'single',
          options: [
            'Penalizing large weight coefficients to prevent overfitting',
            'Setting weights strictly to zero for feature selection',
            'Accelerating gradient descent step sizes',
            'Converting linear models into neural networks',
          ],
          correctOptionIndices: [0],
          explanation: 'L2 regularization penalizes the sum of squared weights, shrinking coefficients to mitigate overfitting.',
          points: 15,
        },
      ],
    },
    assignment: {
      title: 'End-to-End Classification Pipeline on Housing Data',
      description:
        'Construct an end-to-end classification pipeline in Python utilizing Scikit-Learn. Perform missing value imputation, one-hot encoding, feature scaling, model selection with 5-fold cross-validation, and plot confusion matrices.',
      maxPoints: 100,
    },
  },

  // 7. Technical Aptitude & Problem Solving
  {
    title: 'Technical Aptitude & Quantitative Problem Solving',
    category: 'Career & Aptitude',
    level: 'all',
    language: 'English',
    price: 0,
    description:
      'Sharpen analytical rigor and numerical agility required for top-tier engineering technical assessments, covering ratios, probability, combinatorics, speed-distance dynamics, and logical deductions.',
    thumbnailUrl: 'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=800&q=80',
    outcomes: [
      'Solve complex percentage, interest, and ratio problems mentally under time constraints',
      'Apply combinatorial principles and Bayes’ theorem to probabilistic engineering problems',
      'Analyze relative velocity, work-rate equations, and time-distance scenarios',
      'Construct valid logical deductions and identify informal fallacies',
    ],
    prerequisites: ['High-school algebraic fundamentals'],
    instructorEmail: 'prof.vikram@collablearn.local',
    sections: [
      {
        title: 'Quantitative Foundations & Probability',
        lessons: [
          {
            title: 'Percentages, Ratios & Weighted Averages',
            type: 'youtube',
            youtubeVideoId: 'D35fS1l9u3A',
            durationSeconds: 2000,
            isFreePreview: true,
            textContent: `Quantitative agility relies on conceptualizing ratios as proportional relationships rather than static fractions.

Successive percentage changes do not sum arithmetically; compounding multipliers provide instant mental shortcuts for complex financial and scaling computations. Weighted averages allow balancing distributed throughputs across heterogeneous nodes.`,
          },
          {
            title: 'Permutations, Combinations & Probability',
            type: 'youtube',
            youtubeVideoId: 'jGkL2F56V6w',
            durationSeconds: 2400,
            textContent: `Permutations count ordered arrangements where position matters, governed by n! / (n - r)!. Combinations count selections where order is irrelevant, governed by n! / (r!(n - r)!).

Understanding mutually exclusive versus independent events underpins risk modeling and network packet loss calculations.`,
          },
        ],
        quiz: {
          title: 'Quantitative Aptitude Test',
          description: 'Assess mathematical and logical agility.',
          timeLimitMinutes: 10,
          passingScorePercentage: 70,
          questions: [
            {
              questionText: 'If an item price increases by 20% and then decreases by 20%, what is the net percentage change?',
              type: 'single',
              options: ['0% (No change)', '4% decrease', '2% decrease', '4% increase'],
              correctOptionIndices: [1],
              explanation: '1.20 * 0.80 = 0.96, which represents a net 4% decrease.',
              points: 10,
            },
          ],
        },
      },
    ],
    finalQuiz: {
      title: 'Aptitude & Logical Reasoning Final Battery',
      description: 'Comprehensive speed and precision evaluation.',
      timeLimitMinutes: 15,
      passingScorePercentage: 75,
      questions: [
        {
          questionText: 'How many distinct ways can a committee of 3 be chosen from a group of 8 individuals?',
          type: 'single',
          options: ['56', '336', '24', '120'],
          correctOptionIndices: [0],
          explanation: '8C3 = (8 * 7 * 6) / (3 * 2 * 1) = 56 ways.',
          points: 15,
        },
      ],
    },
    assignment: {
      title: 'Analytical Case Study: Network Capacity Planning',
      description:
        'Analyze a simulated telemetry dataset of user traffic arriving at server clusters. Calculate peak probability bounds using Poisson and Binomial models to recommend optimal server provisioning without wasteful over-allocation.',
      maxPoints: 100,
    },
  },

  // 8. Product Design Systems
  {
    title: 'UI/UX & Product Design Systems for Engineers',
    category: 'Design & Skills',
    level: 'all',
    language: 'English',
    price: 0,
    description:
      'Learn how engineers build beautiful, accessible user interfaces without relying on generic AI templates. Master typography scales, visual hierarchies, color token semantics, micro-interactions, and Figma code integration.',
    thumbnailUrl: 'https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?w=800&q=80',
    outcomes: [
      'Structure accessible color palettes and typographic hierarchies conforming to WCAG AA',
      'Architect design tokens mapping directly between Figma and Tailwind CSS',
      'Eliminate visual clutter and clichés in software product design',
      'Implement restrained, purposeful micro-interactions and transitions',
    ],
    prerequisites: ['Interest in visual design and frontend product craftsmanship'],
    instructorEmail: 'marcus.chen@collablearn.local',
    sections: [
      {
        title: 'Design Systems & Token Architecture',
        lessons: [
          {
            title: 'Design Tokens, Spacing Grids & Typography Scales',
            type: 'youtube',
            youtubeVideoId: 'FTFaQWZBqQ8',
            durationSeconds: 2800,
            isFreePreview: true,
            textContent: `Design systems provide an authoritative single source of truth connecting product design and frontend code.

Design tokens abstract low-level visual values—such as hexadecimal colors, font sizing scales, and spacing units—into semantic variables (like --color-surface and --space-md). Adhering to an 8px base rhythm guarantees spatial consistency across varied screen viewports.

Pairing an expressive optical serif with a highly legible sans-serif establishes distinct editorial personality while preserving micro-copy legibility.`,
          },
        ],
        quiz: {
          title: 'Design System Fundamentals Assessment',
          description: 'Evaluate your understanding of tokens, typography, and contrast.',
          timeLimitMinutes: 10,
          passingScorePercentage: 70,
          questions: [
            {
              questionText: 'What minimum contrast ratio is required by WCAG AA standards for normal body text?',
              type: 'single',
              options: ['3:1', '4.5:1', '7:1', '2:1'],
              correctOptionIndices: [1],
              explanation: 'WCAG AA requires a minimum contrast ratio of 4.5:1 for regular text against its background.',
              points: 10,
            },
          ],
        },
      },
    ],
    finalQuiz: {
      title: 'Design Systems & Product Engineering Final Exam',
      description: 'Comprehensive design token and interface hierarchy evaluation.',
      timeLimitMinutes: 15,
      passingScorePercentage: 75,
      questions: [
        {
          questionText: 'Why should software products avoid saturated neon gradients and uniform rounded-2xl radii on every component?',
          type: 'single',
          options: [
            'They create visual noise, reduce hierarchy contrast, and give interfaces a generic template feel.',
            'Browsers cannot render borders greater than 8px.',
            'Screen readers crash when gradients are applied.',
            'Colors with high saturation consume more network bandwidth.',
          ],
          correctOptionIndices: [0],
          explanation: 'Restrained borders and deliberate whitespace create clear information hierarchy and professional editorial authority.',
          points: 15,
        },
      ],
    },
    assignment: {
      title: 'Design System Token Specification & Component Audit',
      description:
        'Perform a visual audit of an existing application. Define a complete design token palette (canvas, surface, ink, primary, accent, danger), a typographic scale, and build 3 production-grade accessible components in Tailwind CSS.',
      maxPoints: 100,
    },
  },
];
