import { cn } from '@/lib/cn';
import type { HTMLAttributes, ReactNode } from 'react';
import type { NeonTone } from '@/types';

type BadgeTone = NeonTone | 'neutral';

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  children: ReactNode;
  tone?: BadgeTone;
  size?: 'sm' | 'md';
}

const toneMap: Record<BadgeTone, string> = {
  purple: 'border-neon-purple/40 bg-neon-purple/10 text-neon-purple',
  cyan: 'border-neon-cyan/40 bg-neon-cyan/10 text-neon-cyan',
  pink: 'border-neon-pink/40 bg-neon-pink/10 text-neon-pink',
  neutral: 'border-white/10 bg-white/5 text-white/70',
};

const sizeMap = {
  sm: 'px-2 py-0.5 text-[10px] tracking-widest uppercase',
  md: 'px-2.5 py-1 text-xs tracking-wide',
} as const;

export const Badge = ({
  children,
  tone = 'neutral',
  size = 'sm',
  className,
  ...rest
}: BadgeProps) => (
  <span
    className={cn(
      'inline-flex items-center gap-1 rounded-full border font-medium',
      toneMap[tone],
      sizeMap[size],
      className,
    )}
    {...rest}
  >
    {children}
  </span>
);
