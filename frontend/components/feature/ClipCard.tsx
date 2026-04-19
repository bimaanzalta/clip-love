'use client';

import { Badge } from '@/components/ui/Badge';
import { GlassCard } from '@/components/ui/GlassCard';
import { useToast } from '@/components/ui/Toast';
import { DownloadIcon, FlameIcon, PlayIcon } from '@/components/icons';
import { formatRange, formatRelativeDate, formatScore } from '@/lib/format';
import { exportClipAsScript, copyToClipboard } from '@/lib/export';
import type { Clip } from '@/types';

interface ClipCardProps {
  clip: Clip;
}

const toneForScore = (score: number) => {
  if (score >= 8) return 'pink' as const;
  if (score >= 7) return 'purple' as const;
  return 'cyan' as const;
};

const posterGradient: Record<'pink' | 'purple' | 'cyan', string> = {
  pink:
    'bg-[radial-gradient(circle_at_30%_30%,rgba(244,114,182,0.5),transparent_60%),radial-gradient(circle_at_70%_70%,rgba(168,85,247,0.35),transparent_55%)]',
  purple:
    'bg-[radial-gradient(circle_at_30%_30%,rgba(168,85,247,0.5),transparent_60%),radial-gradient(circle_at_70%_70%,rgba(34,211,238,0.3),transparent_55%)]',
  cyan:
    'bg-[radial-gradient(circle_at_30%_30%,rgba(34,211,238,0.5),transparent_60%),radial-gradient(circle_at_70%_70%,rgba(168,85,247,0.3),transparent_55%)]',
};

export const ClipCard = ({ clip }: ClipCardProps) => {
  const { toast } = useToast();
  const tone = toneForScore(clip.score);

  const handleDownload = () => {
    exportClipAsScript(clip);
    toast(`"${clip.title.slice(0, 30)}" downloaded`, 'success');
  };

  const handleCopy = async () => {
    try {
      await copyToClipboard(`${clip.title}\n${formatRange(clip.start, clip.end)} · Score ${clip.score.toFixed(1)}`);
      toast('Copied to clipboard', 'success');
    } catch {
      toast('Copy failed', 'error');
    }
  };

  return (
    <GlassCard padding="none" className="overflow-hidden group">
      <div className={`relative aspect-[9/16] ${posterGradient[tone]}`}>
        <div
          className="absolute inset-0 opacity-40"
          style={{
            backgroundImage:
              'linear-gradient(rgba(255,255,255,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.06) 1px, transparent 1px)',
            backgroundSize: '28px 28px',
          }}
        />
        <div className="absolute left-3 top-3">
          <Badge tone={tone}>
            <FlameIcon className="h-3 w-3" />
            {formatScore(clip.score)}
          </Badge>
        </div>
        <div className="absolute right-3 top-3">
          <Badge tone="neutral">9:16</Badge>
        </div>
        <div className="absolute left-1/2 top-1/2 flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-white/25 bg-white/10 text-white backdrop-blur-xl transition-transform group-hover:scale-110">
          <PlayIcon className="h-5 w-5" />
        </div>
        <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-[11px] text-white/80">
          <span className="rounded-full border border-white/10 bg-black/40 px-2 py-0.5 backdrop-blur">
            {formatRange(clip.start, clip.end)}
          </span>
          <span>{formatRelativeDate(clip.createdAt)}</span>
        </div>
      </div>
      <div className="flex items-start justify-between gap-3 p-4">
        <button
          type="button"
          onClick={handleCopy}
          className="flex-1 text-left"
          title="Click to copy clip info"
        >
          <h3 className="line-clamp-2 text-sm font-semibold text-white hover:text-neon-cyan transition-colors">
            {clip.title}
          </h3>
        </button>
        <button
          type="button"
          onClick={handleDownload}
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-white/70 transition-colors hover:border-neon-cyan/50 hover:text-neon-cyan"
          aria-label="Download clip"
        >
          <DownloadIcon className="h-4 w-4" />
        </button>
      </div>
    </GlassCard>
  );
};
