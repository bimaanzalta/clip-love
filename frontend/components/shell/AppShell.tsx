import type { ReactNode } from 'react';
import { Sidebar } from './Sidebar';

interface AppShellProps {
  children: ReactNode;
}

export const AppShell = ({ children }: AppShellProps) => (
  <div className="flex min-h-screen">
    <Sidebar />
    <main className="relative flex-1">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_80%_-10%,rgba(168,85,247,0.18),transparent_45%),radial-gradient(circle_at_-5%_90%,rgba(34,211,238,0.12),transparent_40%)]" />
      <div className="relative mx-auto flex w-full max-w-7xl flex-col gap-10 px-10 py-10">
        {children}
      </div>
    </main>
  </div>
);
