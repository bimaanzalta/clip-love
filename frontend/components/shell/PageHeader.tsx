import type { ReactNode } from 'react';
import { GradientText } from '@/components/ui/GradientText';
import { Badge } from '@/components/ui/Badge';

interface PageHeaderProps {
  eyebrow?: string;
  title: string;
  description?: string;
  actions?: ReactNode;
}

export const PageHeader = ({ eyebrow, title, description, actions }: PageHeaderProps) => (
  <header className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
    <div className="flex flex-col gap-3">
      {eyebrow ? <Badge tone="cyan">{eyebrow}</Badge> : null}
      <GradientText as="h1" className="text-4xl md:text-5xl">
        {title}
      </GradientText>
      {description ? (
        <p className="max-w-2xl text-sm leading-relaxed text-white/60 md:text-base">
          {description}
        </p>
      ) : null}
    </div>
    {actions ? <div className="flex items-center gap-3">{actions}</div> : null}
  </header>
);
