'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { PageHeader } from '@/components/shell/PageHeader';
import { UrlInput } from '@/components/feature/UrlInput';
import { ProjectCard } from '@/components/feature/ProjectCard';
import { GlassCard } from '@/components/ui/GlassCard';
import { NeonButton } from '@/components/ui/NeonButton';
import { Badge } from '@/components/ui/Badge';
import { GradientText } from '@/components/ui/GradientText';
import { ArrowRightIcon, FilmIcon, FlameIcon, ScissorsIcon } from '@/components/icons';
import { mockClips, mockProjects } from '@/lib/mock-data';
import { analyzeUrl, healthCheck } from '@/lib/api';
import { formatScore } from '@/lib/format';

const stats = [
  { label: 'Clips generated', value: '128', tone: 'purple' as const, hint: '+12 this week' },
  { label: 'Avg hook score', value: '7.8', tone: 'pink' as const, hint: 'Top 3 · 8.6 / 8.4 / 8.1' },
  { label: 'Render minutes', value: '42.0', tone: 'cyan' as const, hint: 'out of 100 included' },
];

type Toast = { id: number; message: string; type: 'success' | 'error' | 'info' };
type ProcessStep = 'idle' | 'checking' | 'analyzing' | 'reranking' | 'done';

const stepLabel: Record<ProcessStep, string> = {
  idle: '',
  checking: 'Connecting to backend…',
  analyzing: 'Windowing segments and scoring signals…',
  reranking: 'LLM reranking top candidates…',
  done: 'Done!',
};

export default function DashboardPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState<ProcessStep>('idle');
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [backendOnline, setBackendOnline] = useState<boolean | null>(null);
  const [maxResults, setMaxResults] = useState(10);
  const [shortsMode, setShortsMode] = useState(false);

  useEffect(() => {
    healthCheck().then(setBackendOnline);
  }, []);

  const addToast = (message: string, type: Toast['type']) => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 5000);
  };

  const handleGenerate = async (url: string) => {
    setLoading(true);
    setStep('checking');

    try {
      const online = await healthCheck();
      if (!online) {
        addToast('Backend offline. Start it with `npm run dev` in the repo root.', 'error');
        return;
      }

      setStep('analyzing');
      const result = await analyzeUrl(url, { maxResults, shortsMode });

      setStep('reranking');
      // brief pause so the reranking step is visible
      await new Promise((r) => setTimeout(r, 600));

      sessionStorage.setItem('editor_project', JSON.stringify(result.project));
      sessionStorage.setItem('editor_hooks', JSON.stringify(result.hooks));
      sessionStorage.setItem('editor_stats', JSON.stringify(result.stats));

      setStep('done');
      addToast(
        `Found ${result.hooks.length} hooks · top score ${formatScore(result.hooks[0]?.score ?? 0)} — opening editor`,
        'success',
      );
      setTimeout(() => router.push('/editor'), 900);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unknown error';
      addToast(`Error: ${msg}`, 'error');
    } finally {
      setLoading(false);
      setStep('idle');
    }
  };

  const topClips = [...mockClips].sort((a, b) => b.score - a.score).slice(0, 3);

  return (
    <div className="animate-fade-in flex flex-col gap-10">
      {/* Toasts */}
      <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-2">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`animate-fade-in flex max-w-sm items-center gap-3 rounded-2xl border px-4 py-3 text-sm shadow-lg backdrop-blur-xl ${
              toast.type === 'success'
                ? 'border-neon-cyan/40 bg-bg-raised/90 text-white shadow-neon-cyan'
                : toast.type === 'error'
                  ? 'border-neon-pink/40 bg-bg-raised/90 text-white shadow-neon-pink'
                  : 'border-white/15 bg-bg-raised/90 text-white'
            }`}
          >
            <span
              className={`h-2 w-2 shrink-0 rounded-full ${
                toast.type === 'success' ? 'bg-neon-cyan' : toast.type === 'error' ? 'bg-neon-pink animate-pulse' : 'bg-white/60'
              }`}
            />
            {toast.message}
          </div>
        ))}
      </div>

      <PageHeader
        eyebrow="Studio"
        title="Welcome back, creator"
        description="Drop a long-form URL and our neon engine will surface the moments most likely to stop the scroll."
        actions={
          <div className="flex items-center gap-3">
            {backendOnline !== null && (
              <div className="flex items-center gap-2 rounded-full border border-white/10 bg-bg-raised/60 px-3 py-1.5 text-xs">
                <span className={`h-1.5 w-1.5 rounded-full ${backendOnline ? 'bg-neon-cyan animate-pulse shadow-neon-cyan' : 'bg-neon-pink'}`} />
                <span className={backendOnline ? 'text-neon-cyan' : 'text-neon-pink'}>
                  {backendOnline ? 'Backend online' : 'Backend offline'}
                </span>
              </div>
            )}
            <Link href="/editor">
              <NeonButton tone="purple" variant="outline" size="md" rightIcon={<ArrowRightIcon />}>
                Open editor
              </NeonButton>
            </Link>
          </div>
        }
      />

      <UrlInput onSubmit={handleGenerate} loading={loading} />

      <div className="flex flex-wrap items-center gap-4 rounded-2xl border border-white/5 bg-bg-raised/40 px-5 py-3 backdrop-blur-xl">
        <span className="text-[10px] uppercase tracking-[0.2em] text-white/40">Options</span>
        <div className="flex items-center gap-3">
          <label className="text-xs text-white/50">Max clips</label>
          <div className="flex items-center gap-2">
            <input
              type="range"
              min={3}
              max={30}
              value={maxResults}
              onChange={(e) => setMaxResults(Number(e.target.value))}
              className="h-1 w-28 cursor-pointer accent-neon-pink"
            />
            <span className="w-6 text-right font-mono text-xs text-white/70">{maxResults}</span>
          </div>
        </div>
        <div className="h-4 w-px bg-white/10" />
        <button
          type="button"
          onClick={() => setShortsMode((v) => !v)}
          className={`flex items-center gap-2 rounded-full border px-3 py-1 text-xs transition-colors ${
            shortsMode
              ? 'border-neon-purple/50 bg-neon-purple/10 text-neon-purple'
              : 'border-white/10 text-white/40 hover:border-white/20 hover:text-white/70'
          }`}
        >
          <span className={`h-1.5 w-1.5 rounded-full ${shortsMode ? 'bg-neon-purple animate-pulse' : 'bg-white/20'}`} />
          Shorts mode ≤58s
        </button>
        {shortsMode && (
          <span className="text-[10px] text-white/40">Windowing diset ke maks 58 detik, cocok untuk Shorts/Reels/TikTok</span>
        )}
      </div>

      {loading && step !== 'idle' && (
        <div className="glass-panel animate-fade-in flex flex-col gap-4 rounded-2xl p-6">
          <div className="flex items-center gap-3">
            <span className="h-2 w-2 animate-pulse rounded-full bg-neon-pink shadow-neon-pink" />
            <span className="text-sm text-white/80">{stepLabel[step]}</span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/5">
            <div
              className="h-full rounded-full bg-gradient-to-r from-neon-purple via-neon-pink to-neon-cyan transition-all duration-700"
              style={{
                width:
                  step === 'checking' ? '15%' :
                  step === 'analyzing' ? '55%' :
                  step === 'reranking' ? '85%' :
                  '100%',
              }}
            />
          </div>
          <div className="flex gap-4 text-xs text-white/40">
            {(['checking', 'analyzing', 'reranking'] as const).map((s) => {
              const done = ['analyzing', 'reranking', 'done'].indexOf(step) > ['analyzing', 'reranking', 'done'].indexOf(s) - 1;
              return (
                <span key={s} className={`flex items-center gap-1 ${done ? 'text-white/70' : ''}`}>
                  <span className={`h-1 w-1 rounded-full ${s === step ? 'bg-neon-pink animate-pulse' : done ? 'bg-neon-cyan' : 'bg-white/20'}`} />
                  {{ checking: 'Connect', analyzing: 'Score signals', reranking: 'LLM rerank' }[s]}
                </span>
              );
            })}
          </div>
        </div>
      )}

      <section className="grid gap-4 md:grid-cols-3">
        {stats.map((stat) => (
          <GlassCard key={stat.label} className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <Badge tone={stat.tone}>{stat.label}</Badge>
              <FlameIcon className="h-4 w-4 text-white/40" />
            </div>
            <GradientText className="text-4xl">{stat.value}</GradientText>
            <span className="text-xs text-white/50">{stat.hint}</span>
          </GlassCard>
        ))}
      </section>

      <section className="flex flex-col gap-5">
        <div className="flex items-end justify-between">
          <div className="flex flex-col gap-1">
            <span className="text-[10px] uppercase tracking-[0.25em] text-white/40">Recent projects</span>
            <h2 className="text-2xl font-semibold text-white">Source videos you are working with</h2>
          </div>
          <Link href="/clips" className="group inline-flex items-center gap-1 text-xs font-medium text-neon-cyan hover:text-white">
            View all
            <ArrowRightIcon className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {mockProjects.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <GlassCard className="flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <Badge tone="pink">
              <FlameIcon className="h-3 w-3" />
              Top hooks today
            </Badge>
            <Link href="/editor" className="text-xs text-white/60 transition-colors hover:text-white">
              Edit in studio →
            </Link>
          </div>
          <ul className="flex flex-col divide-y divide-white/5">
            {topClips.map((clip, index) => (
              <li key={clip.id} className="flex items-center gap-4 py-3">
                <span className="font-mono text-sm text-white/40">
                  {(index + 1).toString().padStart(2, '0')}
                </span>
                <div className="flex flex-1 flex-col">
                  <span className="text-sm font-medium text-white">{clip.title}</span>
                  <span className="text-xs text-white/40">Project {clip.projectId.replace('p_', '#')}</span>
                </div>
                <span className="font-mono text-sm text-neon-pink">{formatScore(clip.score)}</span>
              </li>
            ))}
          </ul>
        </GlassCard>

        <GlassCard className="relative overflow-hidden">
          <div className="absolute -right-16 -top-20 h-48 w-48 rounded-full bg-neon-purple/30 blur-3xl" />
          <div className="absolute -bottom-20 -left-16 h-48 w-48 rounded-full bg-neon-cyan/20 blur-3xl" />
          <div className="relative flex h-full flex-col gap-4">
            <Badge tone="cyan">Pro tip</Badge>
            <GradientText as="h3" className="text-xl">Ship one short a day for 30 days</GradientText>
            <p className="text-sm text-white/60">
              Creators who post daily for a month grow on average 4.2× faster. Let Clip.love
              auto-queue your best hooks and keep the flywheel spinning.
            </p>
            <div className="mt-auto flex gap-3">
              <NeonButton tone="pink" size="sm" leftIcon={<FilmIcon />}>Start a series</NeonButton>
              <NeonButton tone="cyan" variant="ghost" size="sm" leftIcon={<ScissorsIcon />}>Templates</NeonButton>
            </div>
          </div>
        </GlassCard>
      </section>
    </div>
  );
}
