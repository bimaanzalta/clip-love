'use client';

import { cn } from '@/lib/cn';
import type { ButtonHTMLAttributes, ReactNode } from 'react';
import type { NeonTone } from '@/types';

type ButtonTone = NeonTone | 'neutral';
type Variant = 'solid' | 'outline' | 'ghost';
type Size = 'sm' | 'md' | 'lg';

interface NeonButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
  tone?: ButtonTone;
  variant?: Variant;
  size?: Size;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
}

const toneSolid: Record<ButtonTone, string> = {
  purple:
    'bg-neon-purple/90 text-white shadow-neon-purple hover:bg-neon-purple hover:shadow-[0_0_32px_rgba(168,85,247,0.65)]',
  cyan:
    'bg-neon-cyan/90 text-bg shadow-neon-cyan hover:bg-neon-cyan hover:shadow-[0_0_32px_rgba(34,211,238,0.65)]',
  pink:
    'bg-neon-pink/90 text-white shadow-neon-pink hover:bg-neon-pink hover:shadow-[0_0_32px_rgba(244,114,182,0.65)]',
  neutral:
    'bg-white/10 text-white/80 hover:bg-white/15',
};

const toneOutline: Record<ButtonTone, string> = {
  purple:
    'border border-neon-purple/60 text-neon-purple hover:bg-neon-purple/10 hover:shadow-neon-purple',
  cyan:
    'border border-neon-cyan/60 text-neon-cyan hover:bg-neon-cyan/10 hover:shadow-neon-cyan',
  pink:
    'border border-neon-pink/60 text-neon-pink hover:bg-neon-pink/10 hover:shadow-neon-pink',
  neutral:
    'border border-white/15 text-white/70 hover:bg-white/5',
};

const toneGhost: Record<ButtonTone, string> = {
  purple: 'text-neon-purple hover:bg-neon-purple/10',
  cyan: 'text-neon-cyan hover:bg-neon-cyan/10',
  pink: 'text-neon-pink hover:bg-neon-pink/10',
  neutral: 'text-white/60 hover:bg-white/5',
};

const sizes: Record<Size, string> = {
  sm: 'px-3 py-1.5 text-xs',
  md: 'px-4 py-2 text-sm',
  lg: 'px-6 py-3 text-base',
};

export const NeonButton = ({
  children,
  tone = 'purple',
  variant = 'solid',
  size = 'md',
  leftIcon,
  rightIcon,
  className,
  disabled,
  ...rest
}: NeonButtonProps) => {
  const variantClasses =
    variant === 'solid'
      ? toneSolid[tone]
      : variant === 'outline'
        ? toneOutline[tone]
        : toneGhost[tone];

  return (
    <button
      className={cn(
        'group inline-flex items-center justify-center gap-2 rounded-xl font-medium tracking-wide',
        'transition-all duration-200 ease-out will-change-transform',
        'focus:outline-none focus-visible:ring-2 focus-visible:ring-neon-cyan/70 focus-visible:ring-offset-2 focus-visible:ring-offset-bg',
        'disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:shadow-none',
        !disabled && 'hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98]',
        sizes[size],
        variantClasses,
        className,
      )}
      disabled={disabled}
      {...rest}
    >
      {leftIcon ? <span className="flex shrink-0 items-center">{leftIcon}</span> : null}
      <span>{children}</span>
      {rightIcon ? <span className="flex shrink-0 items-center">{rightIcon}</span> : null}
    </button>
  );
};
