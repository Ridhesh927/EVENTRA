import type { ReactNode } from 'react';

type BadgeVariant = 'default' | 'success' | 'error' | 'accent';

interface BadgeProps {
  variant?: BadgeVariant;
  children: ReactNode;
}

const variantClasses: Record<BadgeVariant, string> = {
  default: 'bg-[var(--bg-elevated)] text-[var(--text-secondary)] border-[var(--border-subtle)]',
  success: 'bg-[var(--status-success)]/15 text-[var(--status-success)] border-[var(--status-success)]/30',
  error: 'bg-[var(--status-error)]/15 text-[var(--status-error)] border-[var(--status-error)]/30',
  accent: 'bg-[var(--accent)]/15 text-[var(--accent)] border-[var(--accent)]/30',
};

export function Badge({ variant = 'default', children }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${variantClasses[variant]}`}
    >
      {children}
    </span>
  );
}
