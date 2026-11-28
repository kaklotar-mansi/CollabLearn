import React, { ButtonHTMLAttributes } from 'react';
import { Loader2 } from 'lucide-react';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'accent';
  size?: 'sm' | 'md' | 'lg';
  isLoading?: boolean;
  fullWidth?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

export const Button: React.FC<ButtonProps> = ({
  children,
  variant = 'primary',
  size = 'md',
  isLoading = false,
  fullWidth = false,
  leftIcon,
  rightIcon,
  className = '',
  disabled,
  ...props
}) => {
  const baseStyles =
    'inline-flex items-center justify-center font-medium transition-colors duration-150 rounded-md focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed select-none';

  const sizeStyles = {
    sm: 'text-xs px-3 py-1.5 gap-1.5 h-8',
    md: 'text-sm px-4 py-2 gap-2 h-10',
    lg: 'text-base px-5 py-2.5 gap-2.5 h-11',
  };

  const variantStyles = {
    primary:
      'bg-primary text-white hover:bg-primary-hover dark:bg-primary-dark dark:hover:bg-primary-darkHover focus-visible:ring-primary shadow-subtle',
    secondary:
      'bg-border-light text-ink-light hover:bg-border-light/80 dark:bg-surface-dark dark:text-ink-dark dark:hover:bg-border-dark focus-visible:ring-muted',
    outline:
      'border border-border-light dark:border-border-dark text-ink-light dark:text-ink-dark bg-transparent hover:bg-surface-light dark:hover:bg-surface-dark focus-visible:ring-primary',
    ghost:
      'text-ink-light dark:text-ink-dark bg-transparent hover:bg-surface-light dark:hover:bg-surface-dark focus-visible:ring-primary',
    danger:
      'bg-danger text-white hover:bg-danger/90 focus-visible:ring-danger shadow-subtle',
    accent:
      'bg-accent text-ink-light font-semibold hover:bg-accent-hover focus-visible:ring-accent shadow-subtle',
  };

  return (
    <button
      className={`${baseStyles} ${sizeStyles[size]} ${variantStyles[variant]} ${
        fullWidth ? 'w-full' : ''
      } ${className}`}
      disabled={disabled || isLoading}
      {...props}
    >
      {isLoading ? (
        <Loader2 className="w-4 h-4 animate-spin" />
      ) : (
        <>
          {leftIcon && <span className="inline-flex shrink-0">{leftIcon}</span>}
          <span>{children}</span>
          {rightIcon && <span className="inline-flex shrink-0">{rightIcon}</span>}
        </>
      )}
    </button>
  );
};

