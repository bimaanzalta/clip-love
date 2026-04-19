import Link from 'next/link';
import { cn } from '@/lib/cn';
import { Badge } from '@/components/ui/Badge';
import { GlassCard } from '@/components/ui/GlassCard';
import { ArrowRightIcon, FilmIcon, ScissorsIcon } from '@/components/icons';
import { formatRelativeDate, formatTimestamp } from '@/lib/format';
import type { Project } from '@/types';

interface ProjectCardProps {
  project: Project;
}

const statusTone: Record<Project['status'], 'cyan' | 'pink' | 'purple'> = {
  ready: 'cyan',
  processing: 'pink',
  queued: 'purple',
};

const statusLabel: Record<Project['status'], string> = {
  ready: 'Ready',
  processing: 'Processing',
  queued: 'Queued',
};

export const ProjectCard = ({ project }: ProjectCardProps) => {
  const tone = statusTone[project.status];

  return (
    <GlassCard padding="none" className="overflow-hidden">
      <div
        className={cn(
          'relative h-28 border-b border-white/5 bg-[radial-gradient(circle_at_20%_20%,rgba(168,85,247,0.35),transparent_55%),radial-gradient(circle_at_80%_80%,rgba(34,211,238,0.25),transparent_55%)]',
        )}
      >
        <div
          className="absolute inset-0 opacity-40"
          style={{
            backgroundImage:
              'linear-gradient(rgba(255,255,255,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.06) 1px, transparent 1px)',
            backgroundSize: '32px 32px',
          }}
        />
        <div className="absolute left-4 top-4 flex items-center gap-2">
          <Badge tone={tone}>
            {project.status === 'processing' ? (
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-neon-pink" />
            ) : null}
            {statusLabel[project.status]}
          </Badge>
          <Badge tone="neutral">{formatTimestamp(project.durationSeconds)}</Badge>
        </div>
        <FilmIcon className="absolute right-4 top-4 h-5 w-5 text-white/60" />
      </div>

      <div className="flex flex-col gap-4 p-5">
        <div className="flex flex-col gap-1">
          <h3 className="line-clamp-2 text-base font-semibold text-white">{project.title}</h3>
          <span className="text-xs text-white/40">{formatRelativeDate(project.createdAt)}</span>
        </div>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs text-white/60">
            <ScissorsIcon className="h-3.5 w-3.5 text-neon-cyan" />
            {project.clipsCount} clips
          </div>
          <Link
            href="/editor"
            className="group inline-flex items-center gap-1 text-xs font-medium text-neon-pink transition-colors hover:text-white"
          >
            Open editor
            <ArrowRightIcon className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>
      </div>
    </GlassCard>
  );
};
