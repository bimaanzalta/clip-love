'use client';

import { useEffect, useMemo, useState } from 'react';
import { PageHeader } from '@/components/shell/PageHeader';
import { VideoPlayer } from '@/components/feature/VideoPlayer';
import { TimelineBar } from '@/components/feature/TimelineBar';
import { HookSuggestionItem } from '@/components/feature/HookSuggestionItem';
import { GlassCard } from '@/components/ui/GlassCard';
import { NeonButton } from '@/components/ui/NeonButton';
import { Badge } from '@/components/ui/Badge';
import { GradientText } from '@/components/ui/GradientText';
import { useToast } from '@/components/ui/Toast';
import { DownloadIcon, FlameIcon, ScissorsIcon, SparkleIcon } from '@/components/icons';
import { mockHooks, mockVideoDurationSeconds } from '@/lib/mock-data';
import { formatRange, formatScore } from '@/lib/format';
import { exportHooksAsJson, exportHookAsScript, copyToClipboard, hookToClipboardText } from '@/lib/export';
import { useQueue } from '@/lib/use-queue';
import { analyzeUrl, exportClipsVideo, triggerBlobDownload } from '@/lib/api';
import type { HookSuggestion } from '@/types';
import type { AnalyzeProject, AnalyzeStats, ClipFormat } from '@/lib/api';

const sortOptions = ['score', 'time'] as const;
type SortKey = (typeof sortOptions)[number];

function loadSession(): {
  hooks: HookSuggestion[];
  project: AnalyzeProject | null;
  stats: AnalyzeStats | null;
} {
  try {
    const hooksRaw = sessionStorage.getItem('editor_hooks');
    const projectRaw = sessionStorage.getItem('editor_project');
    const statsRaw = sessionStorage.getItem('editor_stats');
    return {
      hooks: hooksRaw ? (JSON.parse(hooksRaw) as HookSuggestion[]) : [],
      project: projectRaw ? (JSON.parse(projectRaw) as AnalyzeProject) : null,
      stats: statsRaw ? (JSON.parse(statsRaw) as AnalyzeStats) : null,
    };
  } catch {
    return { hooks: [], project: null, stats: null };
  }
}

export default function EditorPage() {
  const { toast } = useToast();
  const { enqueue, enqueueAll, isQueued, queue } = useQueue();

  const [liveHooks, setLiveHooks] = useState<HookSuggestion[]>([]);
  const [project, setProject] = useState<AnalyzeProject | null>(null);
  const [stats, setStats] = useState<AnalyzeStats | null>(null);
  const [selectedId, setSelectedId] = useState<string>('');
  const [checkedIds, setCheckedIds] = useState<Set<string>>(new Set());
  const [sort, setSort] = useState<SortKey>('score');
  const [shortsFilter, setShortsFilter] = useState(false);
  const [reranking, setReranking] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [exportStatus, setExportStatus] = useState('');
  const [clipFormat, setClipFormat] = useState<ClipFormat>('landscape');

  useEffect(() => {
    const session = loadSession();
    if (session.hooks.length > 0) {
      setLiveHooks(session.hooks);
      setProject(session.project);
      setStats(session.stats);
      setSelectedId(session.hooks[0]?.id ?? '');
    } else {
      setSelectedId(mockHooks[0]?.id ?? '');
    }
  }, []);

  const hooks = liveHooks.length > 0 ? liveHooks : mockHooks;
  const isLive = liveHooks.length > 0;
  const durationSeconds = project?.durationSeconds ?? mockVideoDurationSeconds;
  const title = project?.title ?? 'Founder on raising their first million';

  const sorted = useMemo(() => {
    let copy = [...hooks];
    if (shortsFilter) copy = copy.filter((h) => h.end - h.start <= 58);
    return sort === 'score'
      ? copy.sort((a, b) => b.score - a.score)
      : copy.sort((a, b) => a.start - b.start);
  }, [hooks, sort, shortsFilter]);

  const selected = hooks.find((h) => h.id === selectedId) ?? hooks[0];
  const currentTime = selected?.start ?? 0;

  // ---------- actions ----------

  const handleRerank = async () => {
    if (!project?.url) {
      toast('No project loaded. Paste a URL on the Dashboard first.', 'info');
      return;
    }
    setReranking(true);
    try {
      const result = await analyzeUrl(project.url, { maxResults: 6 });
      setLiveHooks(result.hooks);
      setStats(result.stats);
      sessionStorage.setItem('editor_hooks', JSON.stringify(result.hooks));
      sessionStorage.setItem('editor_stats', JSON.stringify(result.stats));
      setSelectedId(result.hooks[0]?.id ?? '');
      toast(`Re-ranked — ${result.hooks.length} hooks, top score ${formatScore(result.hooks[0]?.score ?? 0)}`, 'success');
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Re-rank failed', 'error');
    } finally {
      setReranking(false);
    }
  };

  const handleExportSelected = () => {
    if (!selected) return;
    exportHookAsScript(selected as any, project);
    toast('Script downloaded', 'success');
  };

  const handleExportAllJson = () => {
    exportHooksAsJson(hooks, project);
    toast(`Exported ${hooks.length} hooks as JSON`, 'success');
  };

  const handleCopyHook = async () => {
    if (!selected) return;
    try {
      await copyToClipboard(hookToClipboardText(selected));
      toast('Copied to clipboard', 'success');
    } catch {
      toast('Copy failed', 'error');
    }
  };

  const handleCheck = (id: string, checked: boolean) => {
    setCheckedIds((prev) => {
      const next = new Set(prev);
      checked ? next.add(id) : next.delete(id);
      return next;
    });
  };

  const handleSelectAll = () => {
    if (checkedIds.size === sorted.length) {
      setCheckedIds(new Set());
    } else {
      setCheckedIds(new Set(sorted.map((h) => h.id)));
    }
  };

  const checkedHooks = hooks.filter((h) => checkedIds.has(h.id));

  const handleQueue = (hook: HookSuggestion) => {
    enqueue(hook, title, project?.url ?? '');
    toast(`"${(hook.title ?? hook.hookText).slice(0, 40)}" added to queue`, 'success');
  };

  const handleQueueAll = () => {
    const highScoring = hooks.filter((h) => h.score >= 7);
    enqueueAll(highScoring, title, project?.url ?? '');
    toast(`${highScoring.length} high-scoring hooks queued`, 'success');
  };

  const handleDownloadVideoClip = async (hooksToExport: HookSuggestion[]) => {
    if (!project?.url) {
      toast('No project URL. Paste a URL on the Dashboard first.', 'info');
      return;
    }
    setExporting(true);
    setExportStatus('Connecting…');
    try {
      const clips = hooksToExport.map((h) => ({
        id: h.id,
        start: h.start,
        end: h.end,
        title: h.title ?? h.hookText.slice(0, 60),
      }));
      const { blob, filename } = await exportClipsVideo(project.url, clips, setExportStatus, clipFormat);
      triggerBlobDownload(blob, filename);
      toast(`Downloaded: ${filename}`, 'success');
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Export failed', 'error');
    } finally {
      setExporting(false);
      setExportStatus('');
    }
  };

  return (
    <>
    <div className="animate-fade-in flex flex-col gap-8">
      <PageHeader
        eyebrow={isLive ? 'Studio · Live results' : 'Studio · Editor'}
        title={title}
        description={
          isLive && stats
            ? `${stats.segmentCount} segments · ${hooks.length} hooks · reranker ${stats.rerankerUsed ? 'active' : `off${stats.rerankerFallbackReason ? ` (${stats.rerankerFallbackReason})` : ''}`}`
            : 'Review the hooks our engine surfaced, preview the moment, and send your favorites to export.'
        }
        actions={
          <>
            {isLive && (
              <Badge tone={stats?.rerankerUsed ? 'cyan' : 'purple'}>
                <span className="h-1.5 w-1.5 rounded-full bg-current" />
                {stats?.rerankerUsed ? 'LLM reranked' : 'Rule-based'}
              </Badge>
            )}
            <div className="flex items-center gap-1 rounded-full border border-white/5 bg-bg-raised/60 p-1 text-[11px]">
              {(['landscape', 'portrait-letterbox', 'portrait-crop'] as ClipFormat[]).map((fmt) => (
                <button
                  key={fmt}
                  type="button"
                  onClick={() => setClipFormat(fmt)}
                  title={{ landscape: 'Landscape 16:9', 'portrait-letterbox': 'Portrait + bar hitam (9:16)', 'portrait-crop': 'Portrait crop center (9:16)' }[fmt]}
                  className={
                    fmt === clipFormat
                      ? 'rounded-full bg-white/10 px-2.5 py-1 text-white'
                      : 'rounded-full px-2.5 py-1 text-white/50 hover:text-white'
                  }
                >
                  {{ landscape: '16:9', 'portrait-letterbox': '9:16 ▣', 'portrait-crop': '9:16 ✂' }[fmt]}
                </button>
              ))}
            </div>
            <NeonButton
              tone="cyan"
              variant="outline"
              size="md"
              leftIcon={reranking
                ? <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-neon-cyan/30 border-t-neon-cyan" />
                : <SparkleIcon />}
              disabled={reranking}
              onClick={handleRerank}
            >
              {reranking ? 'Re-ranking…' : 'Re-rank'}
            </NeonButton>
            <NeonButton
              tone="pink"
              size="md"
              disabled={exporting}
              leftIcon={
                exporting
                  ? <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-neon-pink/30 border-t-neon-pink" />
                  : <DownloadIcon />
              }
              onClick={() => handleDownloadVideoClip(hooks)}
            >
              {exporting ? exportStatus || 'Exporting…' : 'Download clips'}
            </NeonButton>
          </>
        }
      />

      <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <div className="flex flex-col gap-6">
          <VideoPlayer
            title={selected?.title ?? selected?.hookText?.slice(0, 40) ?? 'Preview'}
            durationSeconds={durationSeconds}
            currentTime={currentTime}
          />

          <TimelineBar
            durationSeconds={durationSeconds}
            hooks={hooks}
            selectedHookId={selectedId}
            onSelectHook={setSelectedId}
            currentTime={currentTime}
          />

          <GlassCard className="flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <Badge tone="purple">
                <SparkleIcon className="h-3 w-3" />
                Why this hook
              </Badge>
              <span className="text-xs text-white/50">
                {selected ? formatRange(selected.start, selected.end) : '—'}
              </span>
            </div>
            <GradientText className="text-xl">
              {selected?.title ?? selected?.hookText?.slice(0, 60) ?? 'Select a hook'}
            </GradientText>
            <p className="text-sm leading-relaxed text-white/70">
              &ldquo;{selected?.hookText ?? 'Pick a hook on the timeline to see the reasoning.'}&rdquo;
            </p>
            {selected?.reason && (
              <p className="text-xs italic text-white/50">{selected.reason}</p>
            )}
            {selected && (
              <div className="flex flex-wrap gap-2 pt-1">
                <Badge tone="pink">
                  <FlameIcon className="h-3 w-3" />
                  Score {formatScore(selected.score)}
                </Badge>
                <Badge tone="cyan">Standalone {Math.round(selected.signals.standalone * 100)}</Badge>
                <Badge tone="purple">Curiosity {Math.round(selected.signals.curiosity * 100)}</Badge>
                <Badge tone="neutral">Clarity {Math.round(selected.signals.clarity * 100)}</Badge>
              </div>
            )}
            {selected && (
              <div className="flex flex-wrap gap-2 pt-2">
                <NeonButton
                  tone="pink"
                  size="sm"
                  disabled={exporting}
                  leftIcon={
                    exporting
                      ? <span className="h-3 w-3 animate-spin rounded-full border-2 border-neon-pink/30 border-t-neon-pink" />
                      : <DownloadIcon />
                  }
                  onClick={() => handleDownloadVideoClip([selected])}
                >
                  {exporting ? exportStatus || 'Exporting…' : 'Download video clip'}
                </NeonButton>
                <NeonButton tone="cyan" variant="outline" size="sm" leftIcon={<DownloadIcon />} onClick={handleExportSelected}>
                  Script .txt
                </NeonButton>
                <NeonButton tone="cyan" variant="ghost" size="sm" onClick={handleCopyHook}>
                  Copy text
                </NeonButton>
                <NeonButton
                  tone={isQueued(selected.id) ? 'neutral' : 'purple'}
                  variant="outline"
                  size="sm"
                  leftIcon={<ScissorsIcon />}
                  onClick={() => handleQueue(selected)}
                  disabled={isQueued(selected.id)}
                >
                  {isQueued(selected.id) ? 'Queued' : 'Add to queue'}
                </NeonButton>
              </div>
            )}
          </GlassCard>
        </div>

        <aside className="flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <div className="flex flex-col">
              <span className="text-[10px] uppercase tracking-[0.25em] text-white/40">
                {isLive ? 'Live hooks' : 'Hook candidates'}
              </span>
              <span className="text-sm text-white/70">{hooks.length} detected</span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleSelectAll}
                className="text-[11px] text-white/40 hover:text-white/70 transition-colors"
              >
                {checkedIds.size === sorted.length && sorted.length > 0 ? 'Deselect all' : 'Select all'}
              </button>
              <button
                type="button"
                onClick={() => setShortsFilter((v) => !v)}
                className={`flex items-center gap-1 rounded-full border px-2 py-1 text-[11px] transition-colors ${
                  shortsFilter
                    ? 'border-neon-purple/50 bg-neon-purple/10 text-neon-purple'
                    : 'border-white/10 text-white/40 hover:text-white/70'
                }`}
              >
                <span className={`h-1.5 w-1.5 rounded-full ${shortsFilter ? 'bg-neon-purple' : 'bg-white/20'}`} />
                ≤58s
              </button>
              <div className="flex items-center gap-1 rounded-full border border-white/5 bg-bg-raised/60 p-1 text-[11px]">
                {sortOptions.map((option) => (
                  <button
                    key={option}
                    type="button"
                    onClick={() => setSort(option)}
                    className={
                      option === sort
                        ? 'rounded-full bg-white/10 px-2.5 py-1 text-white'
                        : 'rounded-full px-2.5 py-1 text-white/50 hover:text-white'
                    }
                  >
                    By {option}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-3">
            {sorted.map((hook) => (
              <HookSuggestionItem
                key={hook.id}
                hook={hook}
                selected={hook.id === selectedId}
                checked={checkedIds.has(hook.id)}
                queued={isQueued(hook.id)}
                onSelect={setSelectedId}
                onCheck={handleCheck}
                onQueue={handleQueue}
              />
            ))}
          </div>

          <GlassCard className="mt-2 flex items-center justify-between gap-3">
            <div className="flex flex-col">
              <span className="text-[10px] uppercase tracking-[0.2em] text-white/40">Queue</span>
              <span className="text-sm text-white/80">
                {queue.length} total · {sorted.filter((h) => h.score >= 7).length} high-score ready
              </span>
            </div>
            <NeonButton tone="purple" size="sm" leftIcon={<ScissorsIcon />} onClick={handleQueueAll}>
              Queue all ≥7
            </NeonButton>
          </GlassCard>
        </aside>
      </div>
    </div>
    {checkedIds.size > 0 && (
      <div className="fixed bottom-6 left-1/2 z-40 flex -translate-x-1/2 items-center gap-4 rounded-2xl border border-white/10 bg-bg-raised/90 px-5 py-3 shadow-2xl backdrop-blur-xl">
        <span className="text-sm text-white/70">
          <span className="font-semibold text-white">{checkedIds.size}</span> clip{checkedIds.size > 1 ? 's' : ''} selected
        </span>
        <NeonButton
          tone="pink"
          size="sm"
          disabled={exporting}
          leftIcon={
            exporting
              ? <span className="h-3 w-3 animate-spin rounded-full border-2 border-neon-pink/30 border-t-neon-pink" />
              : <DownloadIcon />
          }
          onClick={() => handleDownloadVideoClip(checkedHooks)}
        >
          {exporting ? exportStatus || 'Exporting…' : `Download ${checkedIds.size > 1 ? 'as ZIP' : 'clip'}`}
        </NeonButton>
        <button
          type="button"
          onClick={() => setCheckedIds(new Set())}
          className="text-xs text-white/40 hover:text-white/70 transition-colors"
        >
          Clear
        </button>
      </div>
    )}
    </>
  );
}
