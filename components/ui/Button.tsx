// Adapted from the shadcn/ui Button component (MIT).
import type { ComponentProps } from 'react';
import { cn } from '../../lib/cn';

const variants = {
  default: 'bg-primary text-primary-foreground hover:bg-primary/90',
  outline: 'border border-solid border-line bg-card text-card-foreground hover:bg-accent',
  ghost: 'bg-transparent text-primary hover:bg-accent',
};

export function Button({
  className,
  type = 'button',
  variant = 'default',
  ...props
}: ComponentProps<'button'> & { variant?: keyof typeof variants }) {
  return (
    <button
      type={type}
      data-slot="button"
      data-variant={variant}
      className={cn('inline-flex min-h-9 items-center justify-center gap-2 rounded-md border-0 px-3 py-1.5 text-sm font-semibold transition-colors disabled:pointer-events-none disabled:opacity-50', variants[variant], className)}
      {...props}
    />
  );
}
