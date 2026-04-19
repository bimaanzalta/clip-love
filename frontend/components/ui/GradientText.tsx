import { cn } from '@/lib/cn';
import type { HTMLAttributes, ReactNode } from 'react';

interface GradientTextProps extends HTMLAttributes<HTMLSpanElement> {
  children: ReactNode;
  as?: 'span' | 'h1' | 'h2' | 'h3';
}

export const GradientText = ({
  children,
  className,
  as: Tag = 'span',
  ...rest
}: GradientTextProps) => (
  <Tag className={cn('gradient-text font-semibold tracking-tight', className)} {...rest}>
    {children}
  </Tag>
);
