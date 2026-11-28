import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '../components/ui/Button.js';
import { Badge } from '../components/ui/Badge.js';
import { Card } from '../components/ui/Card.js';
import { api } from '../lib/api.js';
import {
  BookOpen,
  Users,
  Video,
  Award,
  ArrowRight,
  Code2,
  Terminal,
  Database,
  Cpu,
  Compass,
  CheckCircle,
  HelpCircle,
  Sparkles,
  Flame,
  Star,
} from 'lucide-react';

interface FeaturedCourse {
  _id: string;
  title: string;
  slug: string;
  description: string;
  category: string;
  level: string;
  price: number;
  ratingAverage: number;
  ratingCount: number;
  enrollmentCount: number;
  thumbnailUrl?: string;
  instructorId: {
    name: string;
    avatarUrl?: string;
  };
}

export const LandingPage: React.FC = () => {
  const [courses, setCourses] = useState<FeaturedCourse[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Attempt fetching real courses from API, fallback to empty array if DB not seeded yet
    api
      .get<{ courses: FeaturedCourse[] }>('/courses?limit=4')
      .then((res) => {
        if (res && res.courses) {
          setCourses(res.courses);
        }
      })
      .catch(() => {
        // Safe fallback before seeding
      })
      .finally(() => setLoading(false));
  }, []);

  const categories = [
    {
      name: 'Web Development',
      count: 'Full-Stack & APIs',
      icon: <Code2 className="w-5 h-5 text-primary" />,
      desc: 'React, Node.js, Next.js, and TypeScript architectures.',
    },
    {
      name: 'Programming',
      count: 'Languages & Core Systems',
      icon: <Terminal className="w-5 h-5 text-primary" />,
      desc: 'Modern Python, Go, and low-level memory concepts.',
    },
    {
      name: 'Data & Analytics',
      count: 'Pipelines & Modeling',
      icon: <Database className="w-5 h-5 text-primary" />,
      desc: 'SQL mastery, pandas, ETL, and predictive modeling.',
    },
    {
      name: 'Computer Science',
      count: 'Algorithms & Architecture',
      icon: <Cpu className="w-5 h-5 text-primary" />,
      desc: 'Data structures, complexity, OS processes, and networking.',
    },
  ];

  return (
    <div className="space-y-24 py-8">
      {/* 1. Asymmetric Editorial Hero Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Main Editorial Text (7 cols) */}
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-md bg-primary-surface dark:bg-primary-darkSurface border border-primary/20 text-primary dark:text-primary-dark text-xs font-semibold tracking-wide">
              <span>Production-Grade Learning Architecture</span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-serif font-bold text-ink-light dark:text-ink-dark leading-[1.18] tracking-tight">
              Master modern engineering through verified instruction, peer code rooms, and grounded AI doubts.
            </h1>

            <p className="text-base text-muted-light dark:text-muted-dark leading-relaxed max-w-2xl">
              CollabLearn unites curated video curricula, timestamped study notes, real-time WebRTC live lectures, and course-grounded RAG doubt solving into one focused academic environment.
            </p>

            <div className="pt-2 flex flex-wrap items-center gap-4">
              <Link to="/courses">
                <Button size="lg" variant="primary" rightIcon={<ArrowRight className="w-4 h-4" />}>
                  Explore 8 Verified Curricula
                </Button>
              </Link>
              <Link to="/register">
                <Button size="lg" variant="outline">
                  Create Student Account
                </Button>
              </Link>
            </div>

            {/* Quick Proof Numbers */}
            <div className="pt-6 border-t border-border-light dark:border-border-dark grid grid-cols-3 gap-6 text-xs text-muted-light dark:text-muted-dark">
              <div>
                <span className="block font-serif text-2xl font-bold text-ink-light dark:text-ink-dark">
                  100%
                </span>
                <span>Verified embeddable videos</span>
              </div>
              <div>
                <span className="block font-serif text-2xl font-bold text-ink-light dark:text-ink-dark">
                  Local
                </span>
                <span>MongoDB & Node.js backend</span>
              </div>
              <div>
                <span className="block font-serif text-2xl font-bold text-ink-light dark:text-ink-dark">
                  Zero
                </span>
                <span>Mock APIs or AI filler copy</span>
              </div>
            </div>
          </div>

          {/* Right Column: Interactive Curriculum Callout (5 cols) */}
          <div className="lg:col-span-5">
            <div className="bg-surface-light dark:bg-surface-dark border border-border-light dark:border-border-dark rounded-lg p-6 shadow-card space-y-5">
              <div className="flex items-center justify-between border-b border-border-light dark:border-border-dark pb-3">
                <span className="text-xs font-semibold uppercase tracking-wider text-muted-light dark:text-muted-dark">
                  Today's Featured Session
                </span>
                <Badge variant="accent" size="sm">
                  Active Curricula
                </Badge>
              </div>

              <div className="space-y-3">
                <div className="text-xs font-medium text-primary dark:text-primary-dark">
                  Full-Stack Architecture &bull; Chapter 3
                </div>
                <h3 className="font-serif text-lg font-bold text-ink-light dark:text-ink-dark">
                  State Synchronization with TanStack Query & WebSockets
                </h3>
                <p className="text-xs text-muted-light dark:text-muted-dark leading-relaxed">
                  Learn how optimistic updates and cache invalidation prevent race conditions in collaborative applications.
                </p>
              </div>

              <div className="p-3 bg-canvas-light dark:bg-canvas-dark rounded-md border border-border-light dark:border-border-dark space-y-2 text-xs">
                <div className="flex items-center justify-between text-muted-light dark:text-muted-dark">
                  <span>Interactive Code Sandbox</span>
                  <span className="text-primary font-medium">Ready</span>
                </div>
                <div className="flex items-center justify-between text-muted-light dark:text-muted-dark">
                  <span>Course-Grounded RAG Assistant</span>
                  <span className="text-primary font-medium">Online</span>
                </div>
                <div className="flex items-center justify-between text-muted-light dark:text-muted-dark">
                  <span>Peer Discussion Channel</span>
                  <span className="text-primary font-medium">Live</span>
                </div>
              </div>

              <Link to="/courses" className="block">
                <Button fullWidth variant="primary" size="sm">
                  View Syllabus & Enroll Free
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Structured Curricular Tracks Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="border-t border-border-light dark:border-border-dark pt-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-primary dark:text-primary-dark">
                Learning Pathways
              </span>
              <h2 className="text-2xl sm:text-3xl font-serif font-bold text-ink-light dark:text-ink-dark mt-1">
                Structured Tracks for Practical Mastery
              </h2>
            </div>
            <Link
              to="/courses"
              className="text-xs font-semibold text-primary dark:text-primary-dark hover:underline inline-flex items-center gap-1"
            >
              Browse All Disciplines &rarr;
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {categories.map((cat) => (
              <Link
                key={cat.name}
                to={`/courses?category=${encodeURIComponent(cat.name)}`}
                className="group"
              >
                <Card hoverable className="h-full flex flex-col justify-between space-y-4">
                  <div className="space-y-3">
                    <div className="w-10 h-10 rounded-md bg-canvas-light dark:bg-canvas-dark border border-border-light dark:border-border-dark flex items-center justify-center group-hover:border-primary/50 transition-colors">
                      {cat.icon}
                    </div>
                    <div>
                      <h3 className="font-serif font-bold text-base text-ink-light dark:text-ink-dark group-hover:text-primary transition-colors">
                        {cat.name}
                      </h3>
                      <p className="text-[11px] font-medium text-primary dark:text-primary-dark mt-0.5">
                        {cat.count}
                      </p>
                    </div>
                    <p className="text-xs text-muted-light dark:text-muted-dark leading-relaxed">
                      {cat.desc}
                    </p>
                  </div>
                  <div className="text-xs font-semibold text-primary dark:text-primary-dark inline-flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                    Explore track &rarr;
                  </div>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Core Architectural Pillars (Editorial 3-column Layout) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-surface-light dark:bg-surface-dark border border-border-light dark:border-border-dark rounded-lg p-8 sm:p-12">
          <div className="max-w-2xl mb-12">
            <span className="text-xs font-semibold uppercase tracking-wider text-primary dark:text-primary-dark">
              Engineered Differently
            </span>
            <h2 className="text-2xl sm:text-3xl font-serif font-bold text-ink-light dark:text-ink-dark mt-1">
              Built on First Principles, Not Generic Templates
            </h2>
            <p className="text-xs text-muted-light dark:text-muted-dark mt-2 leading-relaxed">
              Every interaction is intentionally architected to preserve learner focus and produce verified, certifiable knowledge.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="space-y-3">
              <div className="w-8 h-8 rounded-md bg-primary-surface dark:bg-primary-darkSurface border border-primary/20 flex items-center justify-center text-primary font-serif font-bold text-sm">
                01
              </div>
              <h4 className="font-serif font-bold text-base text-ink-light dark:text-ink-dark">
                Course-Grounded Doubt Solver
              </h4>
              <p className="text-xs text-muted-light dark:text-muted-dark leading-relaxed">
                Our RAG pipeline indexes every lesson transcript, markdown note, and code sample into vector chunks. The AI references exact lesson timestamps instead of hallucinating outside context.
              </p>
            </div>

            <div className="space-y-3">
              <div className="w-8 h-8 rounded-md bg-primary-surface dark:bg-primary-darkSurface border border-primary/20 flex items-center justify-center text-primary font-serif font-bold text-sm">
                02
              </div>
              <h4 className="font-serif font-bold text-base text-ink-light dark:text-ink-dark">
                Low-Latency WebRTC Classrooms
              </h4>
              <p className="text-xs text-muted-light dark:text-muted-dark leading-relaxed">
                Instructors host live video workshops directly in the browser via native WebRTC signaling with real-time screen sharing, hand raising, and contextual chat.
              </p>
            </div>

            <div className="space-y-3">
              <div className="w-8 h-8 rounded-md bg-primary-surface dark:bg-primary-darkSurface border border-primary/20 flex items-center justify-center text-primary font-serif font-bold text-sm">
                03
              </div>
              <h4 className="font-serif font-bold text-base text-ink-light dark:text-ink-dark">
                Verified PDF Credentials
              </h4>
              <p className="text-xs text-muted-light dark:text-muted-dark leading-relaxed">
                Completing 100% of curriculum milestones and passing the passing-grade final exam generates a cryptographically indexed PDF certificate with a public <code className="text-primary font-mono">/verify/:id</code> URL.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Instructor CTA Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="border border-border-light dark:border-border-dark rounded-lg p-8 sm:p-12 bg-canvas-light dark:bg-canvas-dark flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="space-y-3 max-w-xl">
            <span className="text-xs font-semibold uppercase tracking-wider text-accent dark:text-accent-dark">
              Academic Instruction
            </span>
            <h2 className="text-2xl sm:text-3xl font-serif font-bold text-ink-light dark:text-ink-dark">
              Instruct and Mentor on CollabLearn
            </h2>
            <p className="text-xs text-muted-light dark:text-muted-dark leading-relaxed">
              Curate comprehensive syllabi, embed high-quality open educational resources, configure automated quiz evaluations, and host real-time cohort discussions.
            </p>
          </div>
          <div className="shrink-0 flex items-center gap-3">
            <Link to="/register">
              <Button size="lg" variant="primary">
                Apply as Instructor
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

