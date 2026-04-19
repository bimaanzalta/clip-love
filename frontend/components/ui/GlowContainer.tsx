import { cn } from '@/lib/cn';
import type { HTMLAttributes, ReactNode } from 'react';
import type { NeonTone } from '@/types';

interface GlowContainerProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  tone?: NeonTone;
  intensity?: 'soft' | 'medium' | 'strong';
  pulse?: boolean;
}

const toneShadow: Record<NeonTone, Record<'soft' | 'medium' | 'strong', string>> = {
  purple: {
    soft: 'shadow-[0_0_20px_rgba(168,85,247,0.25)]',
    medium: 'shadow-neon-purple',
    strong: 'shadow-[0_0_40px_rgba(168,85,247,0.7)]',
  },
  cyan: {
    soft: 'shadow-[0_0_20px_rgba(34,211,238,0.25)]',
    medium: 'shadow-neon-cyan',
    strong: 'shadow-[0_0_40px_rgba(34,211,238,0.7)]',
  },
  pink: {
    soft: 'shadow-[0_0_20px_rgba(244,114,182,0.25)]',
    medium: 'shadow-neon-pink',
    strong: 'shadow-[0_0_40px_rgba(244,114,182,0.7)]',
  },
};

const toneBorder: Record<NeonTone, string> = {
  purple: 'neon-border',
  cyan: 'neon-border-cyan',
  pink: 'neon-border-pink',
};

export const GlowContainer = ({
  children,
  tone = 'purple',
  intensity = 'medium',
  pulse = false,
  className,
  ...rest
}: GlowContainerProps) => (
  <div
    className={cn(
      'rounded-2xl bg-bg-raised/60 backdrop-blur-xl',
      toneBorder[tone],
      toneShadow[tone][intensity],
      pulse && 'animate-pulse-glow',
      className,
    )}
    {...rest}
  >
    {children}
  </div>
);
