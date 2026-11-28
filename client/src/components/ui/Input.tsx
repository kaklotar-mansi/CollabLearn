import React, { InputHTMLAttributes, forwardRef } from 'react';

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, helperText, leftIcon, rightIcon, className = '', id, ...props }, ref) => {
    const inputId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined);

    return (
      <div className="w-full space-y-1.5">
        {label && (
          <label
            htmlFor={inputId}
            className="block text-xs font-semibold uppercase tracking-wider text-muted-light dark:text-muted-dark"
          >
            {label}
          </label>
        )}
        <div className="relative flex items-center">
          {leftIcon && (
            <div className="absolute left-3 text-muted-light dark:text-muted-dark pointer-events-none">
              {leftIcon}
            </div>
          )}
          <input
            id={inputId}
            ref={ref}
            className={`w-full h-10 px-3 text-sm bg-surface-light dark:bg-surface-dark text-ink-light dark:text-ink-dark border rounded-md transition-colors duration-150 placeholder:text-muted-light/60 dark:placeholder:text-muted-dark/60 focus:outline-none focus:ring-2 focus:ring-primary dark:focus:ring-primary-dark ${
              leftIcon ? 'pl-9' : ''
            } ${rightIcon ? 'pr-9' : ''} ${
              error
                ? 'border-danger focus:ring-danger'
                : 'border-border-light dark:border-border-dark'
            } ${className}`}
            {...props}
          />
          {rightIcon && (
            <div className="absolute right-3 text-muted-light dark:text-muted-dark">
              {rightIcon}
            </div>
          )}
        </div>
        {error && <p className="text-xs text-danger font-medium mt-1">{error}</p>}
        {helperText && !error && (
          <p className="text-xs text-muted-light dark:text-muted-dark mt-1">{helperText}</p>
        )}
      </div>
    );
  }
);

Input.displayName = 'Input';

