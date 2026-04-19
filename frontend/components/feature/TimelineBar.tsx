'use client';

import { cn } from '@/lib/cn';
import { formatTimestamp } from '@/lib/format';
import type { HookSuggestion } from '@/types';

interface TimelineBarProps {
  durationSeconds: number;
  hooks: HookSuggestion[];
  selectedHookId?: string;
  onSelectHook?: (id: string) => void;
  currentTime?: number;
}

const toneForScore = (score: number): 'pink' | 'purple' | 'cyan' => {
  if (score >= 8) return 'pink';
  if (score >= 7) return 'purple';
  return 'cyan';
};

const toneMarker: Record<'pink' | 'purple' | 'cyan', string> = {
  pink: 'bg-gradient-to-r from-neon-pink/70 to-neon-pink/30 shadow-neon-pink',
  purple: 'bg-gradient-to-r from-neon-purple/70 to-neon-purple/30 shadow-neon-purple',
  cyan: 'bg-gradient-to-r from-neon-cyan/70 to-neon-cyan/30 shadow-neon-cyan',
};

const toneRing: Record<'pink' | 'purple' | 'cyan', string> = {
  pink: 'ring-2 ring-neon-pink',
  purple: 'ring-2 ring-neon-purple',
  cyan: 'ring-2 ring-neon-cyan',
};

const ticks = 8;

export const TimelineBar = ({
  durationSeconds,
  hooks,
  selectedHookId,
  onSelectHook,
  currentTime,
}: TimelineBarProps) => {
  const playhead =
    currentTime !== undefined && durationSeconds > 0
      ? Math.min(100, Math.max(0, (currentTime / durationSeconds) * 100))
      : null;

  return (
    <div className="glass-panel flex flex-col gap-4 rounded-2xl p-5">
      <div className="flex items-center justify-between">
        <div className="flex flex-col">
          <span className="text-[10px] uppercase tracking-[0.25em] text-white/40">
            Hook timeline
          </span>
          <span className="text-sm text-white/70">
            {hooks.length} candidates across {formatTimestamp(durationSeconds)}
          </span>
        </div>
        <div className="flex items-center gap-3 text-[10px] uppercase tracking-[0.2em] text-white/50">
          <LegendDot tone="pink" label="high" />
          <LegendDot tone="purple" label="mid" />
          <LegendDot tone="cyan" label="low" />
        </div>
      </div>

      <div className="relative h-20">
        <div className="absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-gradient-to-r from-transparent via-white/15 to-transparent" />

        {Array.from({ length: ticks + 1 }).map((_, index) => (
          <div
            key={index}
            className="absolute top-1/2 h-2 w-px -translate-y-1/2 bg-white/20"
            style={{ left: `${(index / ticks) * 100}%` }}
          />
        ))}

        {hooks.map((hook) => {
          const left = (hook.start / durationSeconds) * 100;
          const width = Math.max(0.8, ((hook.end - hook.start) / durationSeconds) * 100);
          const tone = toneForScore(hook.score);
          const selected = hook.id === selectedHookId;
          return (
            <button
              key={hook.id}
              type="button"
              onClick={() => onSelectHook?.(hook.id)}
              title={`${hook.title} · ${hook.score.toFixed(1)}`}
              className={cn(
                'group absolute top-1/2 h-6 -translate-y-1/2 rounded-full transition-all duration-200',
                toneMarker[tone],
                selected ? cn('scale-110', toneRing[tone]) : 'opacity-80 hover:opacity-100',
              )}
              style={{ left: `${left}%`, width: `${width}%` }}
            >
              <span
                className={cn(
                  'absolute -top-7 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full border border-white/10 bg-black/70 px-2 py-0.5 text-[10px] text-white backdrop-blur',
                  selected ? 'opacity-100' : 'opacity-0 group-hover:opacity-100',
                )}
              >
                {hook.score.toFixed(1)}
              </span>
            </button>
          );
        })}

        {playhead !== null ? (
          <div
            className="absolute top-0 bottom-0 w-px bg-white shadow-[0_0_12px_rgba(255,255,255,0.7)]"
            style={{ left: `${playhead}%` }}
          >
            <span className="absolute -top-1 left-1/2 h-2 w-2 -translate-x-1/2 rounded-full bg-white" />
          </div>
        ) : null}
      </div>

      <div className="flex justify-between font-mono text-[10px] text-white/40">
        {Array.from({ length: ticks + 1 }).map((_, index) => {
          const t = (index / ticks) * durationSeconds;
          return <span key={index}>{formatTimestamp(t)}</span>;
        })}
      </div>
    </div>
  );
};

const LegendDot = ({ tone, label }: { tone: 'pink' | 'purple' | 'cyan'; label: string }) => {
  const dot: Record<'pink' | 'purple' | 'cyan', string> = {
    pink: 'bg-neon-pink shadow-neon-pink',
    purple: 'bg-neon-purple shadow-neon-purple',
    cyan: 'bg-neon-cyan shadow-neon-cyan',
  };
  return (
    <span className="flex items-center gap-1.5">
      <span className={cn('h-1.5 w-1.5 rounded-full', dot[tone])} />
      {label}
    </span>
  );
};
