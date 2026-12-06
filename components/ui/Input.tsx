// Adapted from the shadcn/ui Input component (MIT).
import type { ComponentProps } from 'react';
import { cn } from '../../lib/cn';

export function Input({ className, ...props }: ComponentProps<'input'>) {
  return (
    <input
      data-slot="input"
      className={cn('h-10 w-full min-w-0 rounded-md border border-solid border-line bg-card px-3 text-base shadow-xs placeholder:text-muted-foreground disabled:opacity-50', className)}
      {...props}
    />
  );
}
