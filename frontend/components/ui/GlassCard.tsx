import { cn } from '@/lib/cn';
import type { HTMLAttributes, ReactNode } from 'react';

interface GlassCardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  padding?: 'none' | 'sm' | 'md' | 'lg';
  interactive?: boolean;
}

const paddingMap = {
  none: '',
  sm: 'p-4',
  md: 'p-6',
  lg: 'p-8',
} as const;

export const GlassCard = ({
  children,
  padding = 'md',
  interactive = false,
  className,
  ...rest
}: GlassCardProps) => (
  <div
    className={cn(
      'glass-panel rounded-2xl',
      paddingMap[padding],
      interactive && 'hover-lift cursor-pointer hover:border-white/20',
      className,
    )}
    {...rest}
  >
    {children}
  </div>
);
