import { cn } from '@/lib/utils';
import { type VariantProps, cva } from 'class-variance-authority';
import type * as React from 'react';

const badgeVariants = cva(
  'inline-flex items-center gap-1 whitespace-nowrap rounded-pill border px-2.5 py-0.5 text-[11px] font-medium transition-colors',
  {
    variants: {
      variant: {
        default: 'border-transparent bg-primary text-primary-foreground',
        secondary: 'border-transparent bg-secondary text-secondary-foreground',
        outline: 'border-border bg-transparent text-muted-foreground',
        soft: 'border-transparent bg-primary-soft text-primary',
        success: 'border-transparent bg-success-soft text-on-success-soft',
        warning: 'border-transparent bg-warning-soft text-on-warning-soft',
        destructive: 'border-transparent bg-destructive-soft text-on-destructive-soft',
        info: 'border-transparent bg-accent-qr-soft text-on-accent-qr',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  },
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { Badge, badgeVariants };
