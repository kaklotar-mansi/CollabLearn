import React from 'react';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
  hoverable?: boolean;
}

export const Card: React.FC<CardProps> = ({
  children,
  className = '',
  onClick,
  hoverable = false,
}) => {
  return (
    <div
      onClick={onClick}
      className={`bg-surface-light dark:bg-surface-dark border border-border-light dark:border-border-dark rounded-lg p-5 shadow-card transition-all duration-150 ${
        hoverable
          ? 'hover:border-primary/40 dark:hover:border-primary-dark/40 hover:shadow-elevated cursor-pointer'
          : ''
      } ${className}`}
    >
      {children}
    </div>
  );
};

