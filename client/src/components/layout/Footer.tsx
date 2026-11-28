import React from 'react';
import { Link } from 'react-router-dom';
import { Logo } from '../ui/Logo.js';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-surface-light dark:bg-surface-dark border-t border-border-light dark:border-border-dark mt-20 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Column 1: Brand & Identity */}
          <div className="md:col-span-1 space-y-3">
            <Logo size="md" />
            <p className="text-xs text-muted-light dark:text-muted-dark leading-relaxed">
              A production-grade, collaborative learning platform engineered for deep mastery. Built with real courses, real videos, real-time mentorship, and AI-assisted doubt resolution.
            </p>
            <div className="text-[11px] text-muted-light/80 dark:text-muted-dark/80 pt-2 font-mono">
              Local Node.js &bull; MongoDB 27017 &bull; WebRTC
            </div>
          </div>

          {/* Column 2: Learning Tracks */}
          <div className="space-y-3">
            <h4 className="font-serif font-semibold text-sm text-ink-light dark:text-ink-dark">
              Curriculum Tracks
            </h4>
            <ul className="space-y-2 text-xs text-muted-light dark:text-muted-dark">
              <li>
                <Link to="/courses?category=Web+Development" className="hover:text-primary transition-colors">
                  Web & Full-Stack Development
                </Link>
              </li>
              <li>
                <Link to="/courses?category=Programming" className="hover:text-primary transition-colors">
                  Programming Languages & Runtimes
                </Link>
              </li>
              <li>
                <Link to="/courses?category=Data+Science" className="hover:text-primary transition-colors">
                  Data Science & Machine Learning
                </Link>
              </li>
              <li>
                <Link to="/courses?category=Computer+Science" className="hover:text-primary transition-colors">
                  Computer Science Fundamentals
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Platform Features */}
          <div className="space-y-3">
            <h4 className="font-serif font-semibold text-sm text-ink-light dark:text-ink-dark">
              Platform Features
            </h4>
            <ul className="space-y-2 text-xs text-muted-light dark:text-muted-dark">
              <li>
                <Link to="/courses" className="hover:text-primary transition-colors">
                  Verified Video Courses
                </Link>
              </li>
              <li>
                <Link to="/leaderboard" className="hover:text-primary transition-colors">
                  Global XP Leaderboards
                </Link>
              </li>
              <li>
                <Link to="/verify/CL-DEMO-SAMPLE" className="hover:text-primary transition-colors">
                  Public Certificate Verification
                </Link>
              </li>
              <li>
                <Link to="/courses" className="hover:text-primary transition-colors">
                  AI Doubt Resolution (RAG & OCR)
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4: Teaching & Academic Standards */}
          <div className="space-y-3">
            <h4 className="font-serif font-semibold text-sm text-ink-light dark:text-ink-dark">
              Academic Standards
            </h4>
            <p className="text-xs text-muted-light dark:text-muted-dark leading-relaxed">
              Every course syllabus undergoes instructor review with strict verification of YouTube educational embeds, original notes, and conceptual quiz batteries.
            </p>
            <div className="pt-2">
              <Link
                to="/register"
                className="inline-block text-xs font-medium text-primary dark:text-primary-dark underline hover:opacity-80"
              >
                Apply as an Instructor &rarr;
              </Link>
            </div>
          </div>
        </div>

        <div className="border-t border-border-light dark:border-border-dark mt-10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-muted-light dark:text-muted-dark">
          <p>&copy; {new Date().getFullYear()} CollabLearn Platform. Open education engineering.</p>
          <div className="flex items-center gap-6">
            <span>WCAG AA Accessible</span>
            <span>REST API v1</span>
            <span>Zero AI Gradients</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

