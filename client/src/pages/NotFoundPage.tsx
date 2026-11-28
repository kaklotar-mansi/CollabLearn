import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '../components/ui/Button.js';
import { BookOpen, Home, Search } from 'lucide-react';

export const NotFoundPage: React.FC = () => {
  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center px-4 text-center">
      <span className="font-mono text-xs uppercase tracking-widest text-accent font-semibold mb-2">
        HTTP 404 — Not Found
      </span>
      <h1 className="font-serif text-4xl sm:text-5xl font-bold text-ink-light dark:text-ink-dark">
        Page Not Found
      </h1>
      <p className="text-sm text-muted-light dark:text-muted-dark mt-3 max-w-md mx-auto leading-relaxed">
        The classroom, curriculum, or resource you are seeking does not exist or has been relocated to another academic path.
      </p>

      <div className="mt-8 flex flex-col sm:flex-row items-center gap-3">
        <Link to="/">
          <Button variant="primary" size="md">
            <Home className="w-4 h-4 mr-2" /> Back to Home
          </Button>
        </Link>
        <Link to="/courses">
          <Button variant="outline" size="md">
            <BookOpen className="w-4 h-4 mr-2" /> Explore Courses
          </Button>
        </Link>
      </div>
    </div>
  );
};
export default NotFoundPage;
