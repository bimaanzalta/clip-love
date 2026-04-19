'use client';

import { cn } from '@/lib/cn';
import { formatRange, formatScore } from '@/lib/format';
import { Badge } from '@/components/ui/Badge';
import { ClockIcon, FlameIcon, ScissorsIcon } from '@/components/icons';
import type { HookSuggestion } from '@/types';

interface HookSuggestionItemProps {
  hook: HookSuggestion;
  selected?: boolean;
  checked?: boolean;
  queued?: boolean;
  onSelect?: (id: string) => void;
  onCheck?: (id: string, checked: boolean) => void;
  onQueue?: (hook: HookSuggestion) => void;
}

const toneForScore = (score: number) => {
  if (score >= 8) return 'pink' as const;
  if (score >= 7) return 'purple' as const;
  return 'cyan' as const;
};

const signalOrder: Array<keyof HookSuggestion['signals']> = [
  'curiosity', 'emotion', 'controversy', 'clarity', 'standalone', 'storytelling',
];

const signalBar: Record<'pink' | 'purple' | 'cyan', string> = {
  pink: 'from-neon-pink/80 to-neon-pink/20',
  purple: 'from-neon-purple/80 to-neon-purple/20',
  cyan: 'from-neon-cyan/80 to-neon-cyan/20',
};

export const HookSuggestionItem = ({
  hook,
  selected,
  checked,
  queued,
  onSelect,
  onCheck,
  onQueue,
}: HookSuggestionItemProps) => {
  const tone = toneForScore(hook.score);

  return (
    <div
      className={cn(
        'group relative w-full rounded-2xl border transition-all duration-200',
        'bg-bg-raised/40 backdrop-blur-xl',
        checked
          ? 'border-neon-cyan/50 shadow-[inset_0_0_0_1px_rgba(34,211,238,0.2)] shadow-neon-cyan'
          : selected
            ? 'border-white/20 shadow-[inset_0_0_0_1px_rgba(244,114,182,0.35)] shadow-neon-pink'
            : 'border-white/5 hover:border-white/15 hover-lift',
      )}
    >
      {/* Checkbox */}
      {onCheck && (
        <button
          type="button"
          onClick={(e) => { e.stopPropagation(); onCheck(hook.id, !checked); }}
          className={cn(
            'absolute left-4 top-4 z-10 flex h-5 w-5 items-center justify-center rounded border-2 transition-colors',
            checked
              ? 'border-neon-cyan bg-neon-cyan text-bg'
              : 'border-white/20 bg-bg/60 text-transparent hover:border-neon-cyan/60',
          )}
          aria-label={checked ? 'Deselect' : 'Select'}
        >
          {checked && (
            <svg viewBox="0 0 12 10" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M1 5l3.5 3.5L11 1" />
            </svg>
          )}
        </button>
      )}

      <button
        type="button"
        onClick={() => onSelect?.(hook.id)}
        className={cn('block w-full p-5 text-left', onCheck && 'pl-12')}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex flex-col gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone={tone}>
                <FlameIcon className="h-3 w-3" />
                Score {formatScore(hook.score)}
              </Badge>
              <Badge tone="neutral">
                <ClockIcon className="h-3 w-3" />
                {formatRange(hook.start, hook.end)}
              </Badge>
              {queued && <Badge tone="purple">Queued</Badge>}
            </div>
            <h3 className="text-base font-semibold text-white">
              {hook.title ?? hook.hookText.slice(0, 60)}
            </h3>
            <p className="text-sm leading-relaxed text-white/60">
              &ldquo;{hook.hookText}&rdquo;
            </p>
          </div>
          <div
            className={cn(
              'flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-2xl border border-white/10 bg-bg/60 font-mono text-lg',
              selected && !checked && 'border-neon-pink/40 text-neon-pink',
              checked && 'border-neon-cyan/40 text-neon-cyan',
            )}
          >
            <span>{formatScore(hook.score)}</span>
            <span className="text-[9px] uppercase tracking-widest text-white/40">/10</span>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-3">
          {signalOrder.map((key) => {
            const value = hook.signals[key];
            return (
              <div key={key} className="flex flex-col gap-1">
                <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.2em] text-white/40">
                  <span>{key}</span>
                  <span className="font-mono text-white/60">{Math.round(value * 100)}</span>
                </div>
                <div className="h-1 overflow-hidden rounded-full bg-white/5">
                  <div
                    className={cn('h-full rounded-full bg-gradient-to-r', signalBar[tone])}
                    style={{ width: `${Math.round(value * 100)}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </button>

      {onQueue && (
        <button
          type="button"
          onClick={(e) => { e.stopPropagation(); onQueue(hook); }}
          disabled={queued}
          title={queued ? 'Already queued' : 'Add to queue'}
          className={cn(
            'absolute right-4 top-4 flex h-7 w-7 items-center justify-center rounded-lg border transition-colors',
            queued
              ? 'border-neon-purple/40 bg-neon-purple/10 text-neon-purple cursor-default'
              : 'border-white/10 bg-white/5 text-white/50 hover:border-neon-purple/50 hover:text-neon-purple',
          )}
        >
          <ScissorsIcon className="h-3.5 w-3.5" />
        </button>
      )}
    </div>
  );
};
