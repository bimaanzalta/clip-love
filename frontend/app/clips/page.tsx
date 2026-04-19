'use client';

import { useMemo, useState } from 'react';
import { PageHeader } from '@/components/shell/PageHeader';
import { ClipCard } from '@/components/feature/ClipCard';
import { NeonButton } from '@/components/ui/NeonButton';
import { Badge } from '@/components/ui/Badge';
import { GlassCard } from '@/components/ui/GlassCard';
import { GradientText } from '@/components/ui/GradientText';
import { useToast } from '@/components/ui/Toast';
import { DownloadIcon, FlameIcon, ScissorsIcon, SparkleIcon } from '@/components/icons';
import { mockClips } from '@/lib/mock-data';
import { exportClipsAsJson } from '@/lib/export';
import { useQueue } from '@/lib/use-queue';
import { cn } from '@/lib/cn';
import { formatScore } from '@/lib/format';

const filters = ['all', 'high', 'recent'] as const;
type Filter = (typeof filters)[number];

const filterLabel: Record<Filter, string> = {
  all: 'All clips',
  high: 'High score (≥7.5)',
  recent: 'Most recent',
};

export default function ClipsPage() {
  const { toast } = useToast();
  const { queue, clearQueue } = useQueue();
  const [filter, setFilter] = useState<Filter>('all');

  const filtered = useMemo(() => {
    if (filter === 'high') return mockClips.filter((c) => c.score >= 7.5);
    if (filter === 'recent')
      return [...mockClips].sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      );
    return [...mockClips].sort((a, b) => b.score - a.score);
  }, [filter]);

  const avgScore =
    mockClips.reduce((t, c) => t + c.score, 0) / Math.max(1, mockClips.length);
  const topScore = Math.max(...mockClips.map((c) => c.score));

  const handleExportAll = () => {
    exportClipsAsJson(filtered);
    toast(`Exported ${filtered.length} clips as JSON`, 'success');
  };

  const handleExportFiltered = () => {
    exportClipsAsJson(filtered);
    toast(`Exported ${filtered.length} clips`, 'success');
  };

  const handleClearQueue = () => {
    clearQueue();
    toast('Queue cleared', 'info');
  };

  return (
    <div className="animate-fade-in flex flex-col gap-8">
      <PageHeader
        eyebrow="Library"
        title="Your clip vault"
        description="Every short produced from your long-form content, ranked by hook strength."
        actions={
          <NeonButton tone="cyan" variant="outline" size="md" leftIcon={<DownloadIcon />} onClick={handleExportAll}>
            Export all JSON
          </NeonButton>
        }
      />

      <section className="grid gap-4 md:grid-cols-3">
        <GlassCard className="flex flex-col gap-2">
          <Badge tone="purple">Total clips</Badge>
          <GradientText className="text-3xl">{mockClips.length}</GradientText>
          <span className="text-xs text-white/50">
            Across {new Set(mockClips.map((c) => c.projectId)).size} projects
          </span>
        </GlassCard>
        <GlassCard className="flex flex-col gap-2">
          <Badge tone="pink">
            <FlameIcon className="h-3 w-3" />
            Top hook score
          </Badge>
          <GradientText className="text-3xl">{formatScore(topScore)}</GradientText>
          <span className="text-xs text-white/50">&ldquo;The truth about raising your first $1M&rdquo;</span>
        </GlassCard>
        <GlassCard className="flex flex-col gap-2">
          <Badge tone="cyan">
            <SparkleIcon className="h-3 w-3" />
            Average score
          </Badge>
          <GradientText className="text-3xl">{formatScore(avgScore)}</GradientText>
          <span className="text-xs text-white/50">Signal-weighted · rule + LLM rerank</span>
        </GlassCard>
      </section>

      {queue.length > 0 && (
        <GlassCard className="flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <Badge tone="purple">
              <ScissorsIcon className="h-3 w-3" />
              Export queue — {queue.length} hooks ready
            </Badge>
            <div className="flex gap-2">
              <NeonButton
                tone="pink"
                size="sm"
                leftIcon={<DownloadIcon />}
                onClick={() => {
                  exportClipsAsJson(queue.map((q) => ({
                    id: q.hook.id,
                    projectId: 'queued',
                    title: q.hook.title ?? q.hook.hookText.slice(0, 60),
                    start: q.hook.start,
                    end: q.hook.end,
                    score: q.hook.score,
                    createdAt: q.queuedAt,
                  })));
                  toast(`Exported ${queue.length} queued hooks`, 'success');
                }}
              >
                Export queue
              </NeonButton>
              <NeonButton tone="neutral" variant="ghost" size="sm" onClick={handleClearQueue}>
                Clear
              </NeonButton>
            </div>
          </div>
          <div className="flex flex-col divide-y divide-white/5">
            {queue.slice(0, 5).map((item) => (
              <div key={item.hook.id} className="flex items-center gap-3 py-2 text-sm">
                <span className="font-mono text-neon-pink">{formatScore(item.hook.score)}</span>
                <span className="flex-1 truncate text-white/80">
                  {item.hook.title ?? item.hook.hookText.slice(0, 50)}
                </span>
                <span className="text-xs text-white/40 truncate max-w-[120px]">{item.projectTitle}</span>
              </div>
            ))}
            {queue.length > 5 && (
              <p className="pt-2 text-xs text-white/40">+{queue.length - 5} more</p>
            )}
          </div>
        </GlassCard>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 rounded-full border border-white/5 bg-bg-raised/60 p-1">
          {filters.map((option) => (
            <button
              key={option}
              type="button"
              onClick={() => setFilter(option)}
              className={cn(
                'rounded-full px-3 py-1.5 text-xs transition-colors',
                filter === option
                  ? 'bg-gradient-to-r from-neon-purple/30 to-neon-pink/20 text-white shadow-[inset_0_0_0_1px_rgba(244,114,182,0.35)]'
                  : 'text-white/50 hover:text-white',
              )}
            >
              {filterLabel[option]}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-3">
          <span className="text-xs text-white/40">{filtered.length} shown</span>
          {filter !== 'all' && (
            <NeonButton tone="cyan" variant="ghost" size="sm" leftIcon={<DownloadIcon />} onClick={handleExportFiltered}>
              Export filtered
            </NeonButton>
          )}
        </div>
      </div>

      <section className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {filtered.map((clip) => (
          <ClipCard key={clip.id} clip={clip} />
        ))}
      </section>
    </div>
  );
}
