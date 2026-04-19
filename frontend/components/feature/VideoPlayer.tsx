'use client';

import { useState } from 'react';
import { cn } from '@/lib/cn';
import { formatTimestamp } from '@/lib/format';
import { PauseIcon, PlayIcon } from '@/components/icons';

interface VideoPlayerProps {
  title: string;
  posterLabel?: string;
  durationSeconds: number;
  currentTime: number;
  onScrub?: (seconds: number) => void;
}

export const VideoPlayer = ({
  title,
  posterLabel = 'Preview',
  durationSeconds,
  currentTime,
  onScrub,
}: VideoPlayerProps) => {
  const [playing, setPlaying] = useState(false);
  const progress = durationSeconds > 0 ? (currentTime / durationSeconds) * 100 : 0;

  return (
    <div className="glass-panel overflow-hidden rounded-2xl">
      <div className="relative aspect-video w-full overflow-hidden bg-[radial-gradient(circle_at_30%_20%,rgba(168,85,247,0.35),transparent_60%),radial-gradient(circle_at_70%_80%,rgba(34,211,238,0.3),transparent_55%)]">
        <div
          className="absolute inset-0 opacity-40"
          style={{
            backgroundImage:
              'linear-gradient(rgba(255,255,255,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.05) 1px, transparent 1px)',
            backgroundSize: '40px 40px',
          }}
        />
        <div className="absolute left-4 top-4 flex items-center gap-2">
          <span className="h-2 w-2 animate-pulse rounded-full bg-neon-pink shadow-neon-pink" />
          <span className="text-[10px] uppercase tracking-[0.25em] text-white/60">
            {posterLabel}
          </span>
        </div>
        <div className="absolute right-4 top-4 rounded-full border border-white/10 bg-black/40 px-3 py-1 text-[11px] text-white/70 backdrop-blur">
          16:9 · 1080p
        </div>

        <button
          type="button"
          onClick={() => setPlaying((prev) => !prev)}
          className={cn(
            'absolute left-1/2 top-1/2 flex h-20 w-20 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full',
            'border border-white/20 bg-white/5 backdrop-blur-xl transition-all duration-200',
            'hover:scale-105 hover:border-neon-cyan/60 hover:shadow-neon-cyan',
          )}
          aria-label={playing ? 'Pause' : 'Play'}
        >
          <span
            className="absolute inset-0 rounded-full opacity-60 blur-xl"
            style={{
              background:
                'radial-gradient(circle, rgba(244,114,182,0.6), rgba(168,85,247,0.3), transparent 70%)',
            }}
          />
          <span className="relative text-white">
            {playing ? <PauseIcon className="h-7 w-7" /> : <PlayIcon className="h-7 w-7" />}
          </span>
        </button>

        <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between text-xs text-white/70">
          <span className="font-medium text-white">{title}</span>
          <span className="rounded-full border border-white/10 bg-black/40 px-2.5 py-1 backdrop-blur">
            {formatTimestamp(currentTime)} / {formatTimestamp(durationSeconds)}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-3 border-t border-white/5 px-5 py-3">
        <button
          type="button"
          onClick={() => setPlaying((prev) => !prev)}
          className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-neon-purple to-neon-pink text-white shadow-neon-purple transition-transform hover:scale-105"
          aria-label={playing ? 'Pause' : 'Play'}
        >
          {playing ? <PauseIcon className="h-3.5 w-3.5" /> : <PlayIcon className="h-3.5 w-3.5" />}
        </button>
        <div className="flex flex-1 items-center gap-3">
          <input
            type="range"
            min={0}
            max={durationSeconds}
            value={Math.min(currentTime, durationSeconds)}
            onChange={(event) => onScrub?.(Number(event.target.value))}
            aria-label="Scrub video"
            className="clip-range flex-1"
            style={{
              background: `linear-gradient(to right, rgba(168,85,247,0.9) 0%, rgba(244,114,182,0.9) ${progress}%, rgba(255,255,255,0.08) ${progress}%)`,
            }}
          />
          <span className="w-20 text-right font-mono text-[11px] text-white/60">
            {formatTimestamp(currentTime)}
          </span>
        </div>
      </div>
    </div>
  );
};
