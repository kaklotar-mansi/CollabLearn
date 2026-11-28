import React from 'react';

interface BadgeProps {
  children: React.ReactNode;
  variant?: 'default' | 'primary' | 'accent' | 'danger' | 'success' | 'outline';
  size?: 'sm' | 'md';
  className?: string;
}

export const Badge: React.FC<BadgeProps> = ({
  children,
  variant = 'default',
  size = 'md',
  className = '',
}) => {
  const sizeStyles = {
    sm: 'text-[11px] px-2 py-0.5',
    md: 'text-xs px-2.5 py-1',
  };

  const variantStyles = {
    default:
      'bg-border-light/60 dark:bg-border-dark/60 text-muted-light dark:text-muted-dark',
    primary:
      'bg-primary-surface dark:bg-primary-darkSurface text-primary dark:text-primary-dark font-medium border border-primary/20',
    accent:
      'bg-accent-surface dark:bg-accent-darkSurface text-amber-800 dark:text-accent-dark font-semibold border border-accent/30',
    danger:
      'bg-danger-surface dark:bg-danger/20 text-danger dark:text-danger-dark font-medium border border-danger/20',
    success:
      'bg-success-surface dark:bg-success/20 text-success dark:text-success-dark font-medium border border-success/20',
    outline:
      'border border-border-light dark:border-border-dark text-muted-light dark:text-muted-dark',
  };

  return (
    <span
      className={`inline-flex items-center gap-1 font-medium rounded-md tracking-tight ${sizeStyles[size]} ${variantStyles[variant]} ${className}`}
    >
      {children}
    </span>
  );
};

