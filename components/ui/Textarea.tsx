// Adapted from the shadcn/ui Textarea component (MIT).
import type { ComponentProps } from 'react';
import { cn } from '../../lib/cn';

export function Textarea({ className, ...props }: ComponentProps<'textarea'>) {
  return (
    <textarea
      data-slot="textarea"
      className={cn('min-h-24 w-full rounded-md border border-solid border-line bg-card px-3 py-2 text-base shadow-xs placeholder:text-muted-foreground disabled:opacity-50', className)}
      {...props}
    />
  );
}
