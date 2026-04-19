'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/cn';
import {
  FilmIcon,
  HomeIcon,
  ScissorsIcon,
  SettingsIcon,
  SparkleIcon,
} from '@/components/icons';
import { GradientText } from '@/components/ui/GradientText';

interface NavItem {
  href: string;
  label: string;
  icon: typeof HomeIcon;
}

const nav: NavItem[] = [
  { href: '/', label: 'Dashboard', icon: HomeIcon },
  { href: '/editor', label: 'Editor', icon: FilmIcon },
  { href: '/clips', label: 'Clips', icon: ScissorsIcon },
];

export const Sidebar = () => {
  const pathname = usePathname();

  return (
    <aside className="sticky top-0 flex h-screen w-64 shrink-0 flex-col border-r border-white/5 bg-bg-raised/40 px-5 py-6 backdrop-blur-xl">
      <Link href="/" className="mb-10 flex items-center gap-2.5">
        <span className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-neon-purple to-neon-pink shadow-neon-purple">
          <SparkleIcon className="h-4 w-4 text-white" />
        </span>
        <span className="flex flex-col leading-tight">
          <GradientText className="text-lg">Clip.love</GradientText>
          <span className="text-[10px] uppercase tracking-[0.2em] text-white/40">
            neon studio
          </span>
        </span>
      </Link>

      <nav className="flex flex-col gap-1">
        <span className="mb-2 px-3 text-[10px] uppercase tracking-[0.2em] text-white/30">
          Workspace
        </span>
        {nav.map(({ href, label, icon: Icon }) => {
          const active = href === '/' ? pathname === '/' : pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                'group flex items-center gap-3 rounded-xl px-3 py-2 text-sm transition-all',
                active
                  ? 'bg-gradient-to-r from-neon-purple/20 via-neon-pink/10 to-transparent text-white shadow-[inset_0_0_0_1px_rgba(168,85,247,0.35)]'
                  : 'text-white/60 hover:bg-white/5 hover:text-white',
              )}
            >
              <Icon
                className={cn(
                  'h-4 w-4 transition-colors',
                  active ? 'text-neon-purple' : 'text-white/50 group-hover:text-white/80',
                )}
              />
              <span>{label}</span>
              {active ? (
                <span className="ml-auto h-1.5 w-1.5 rounded-full bg-neon-pink shadow-neon-pink" />
              ) : null}
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto flex flex-col gap-4">
        <div className="glass-panel rounded-xl p-4">
          <div className="mb-2 flex items-center gap-2">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-neon-cyan shadow-neon-cyan" />
            <span className="text-[10px] uppercase tracking-[0.2em] text-white/50">
              Credits
            </span>
          </div>
          <div className="flex items-baseline gap-1">
            <GradientText className="text-2xl">42</GradientText>
            <span className="text-xs text-white/40">/ 100 min</span>
          </div>
          <div className="mt-3 h-1 overflow-hidden rounded-full bg-white/5">
            <div
              className="h-full rounded-full bg-gradient-to-r from-neon-purple via-neon-pink to-neon-cyan"
              style={{ width: '42%' }}
            />
          </div>
        </div>

        <button
          type="button"
          className="flex items-center gap-3 rounded-xl px-3 py-2 text-sm text-white/60 transition-colors hover:bg-white/5 hover:text-white"
        >
          <SettingsIcon className="h-4 w-4" />
          Settings
        </button>
      </div>
    </aside>
  );
};
