import React from 'react';
import { Link } from 'react-router-dom';

interface LogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

export const Logo: React.FC<LogoProps> = ({ className = '', size = 'md' }) => {
  const iconSizes = {
    sm: 'w-5 h-5',
    md: 'w-6 h-6',
    lg: 'w-8 h-8',
  };

  const textSizes = {
    sm: 'text-lg',
    md: 'text-xl',
    lg: 'text-2xl',
  };

  return (
    <Link
      to="/"
      className={`inline-flex items-center gap-2 text-ink-light dark:text-ink-dark group focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-md p-1 ${className}`}
    >
      {/* Editorial Open Folio Icon */}
      <svg
        className={`${iconSizes[size]} text-primary dark:text-primary-dark transition-transform duration-200 group-hover:scale-105`}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1-2.5-2.5Z" />
        <path d="M6 6h10" />
        <path d="M6 10h10" />
        <path d="M6 14h6" />
      </svg>
      {/* Serif Wordmark */}
      <span className={`font-serif font-bold tracking-tight ${textSizes[size]}`}>
        Collab<span className="text-primary dark:text-primary-dark font-normal italic">Learn</span>
      </span>
    </Link>
  );
};

