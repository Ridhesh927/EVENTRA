import type { InputHTMLAttributes } from 'react';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
}

export function Input({ label, id, error, className = '', ...props }: InputProps) {
  const inputId = id ?? label.toLowerCase().replace(/\s+/g, '-');

  return (
    <div className="flex flex-col gap-1.5">
      <label
        htmlFor={inputId}
        className="text-xs font-medium uppercase tracking-wider text-[var(--text-secondary)]"
      >
        {label}
      </label>
      <input
        id={inputId}
        className={`rounded-lg border bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-secondary)]/60 transition-colors duration-150 focus:border-[var(--accent)] focus:outline-none ${
          error ? 'border-[var(--status-error)]' : 'border-[var(--border-subtle)]'
        } ${className}`}
        {...props}
      />
      {error && (
        <p role="alert" className="text-xs text-[var(--status-error)]">
          {error}
        </p>
      )}
    </div>
  );
}
