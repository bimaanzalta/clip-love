'use client';

import { useState, type FormEvent } from 'react';
import { NeonButton } from '@/components/ui/NeonButton';
import { LinkIcon, SparkleIcon } from '@/components/icons';

interface UrlInputProps {
  onSubmit?: (url: string) => void;
  loading?: boolean;
}

export const UrlInput = ({ onSubmit, loading = false }: UrlInputProps) => {
  const [value, setValue] = useState('');

  const handle = (event: FormEvent) => {
    event.preventDefault();
    if (value.trim()) onSubmit?.(value.trim());
  };

  return (
    <form
      onSubmit={handle}
      className="glass-panel flex flex-col gap-3 rounded-2xl p-4 md:flex-row md:items-center md:gap-3"
    >
      <div className="flex flex-1 items-center gap-3 rounded-xl border border-white/5 bg-bg/60 px-4 py-3 transition-colors focus-within:border-neon-cyan/40 focus-within:shadow-neon-cyan">
        <LinkIcon className="h-4 w-4 text-neon-cyan" />
        <input
          value={value}
          onChange={(event) => setValue(event.target.value)}
          placeholder="Paste a YouTube, TikTok, or podcast URL…"
          disabled={loading}
          className="flex-1 bg-transparent text-sm text-white placeholder:text-white/30 focus:outline-none disabled:opacity-50"
        />
      </div>
      <NeonButton
        type="submit"
        tone="pink"
        disabled={loading || !value.trim()}
        leftIcon={
          loading ? (
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
          ) : (
            <SparkleIcon />
          )
        }
      >
        {loading ? 'Generating…' : 'Generate clips'}
      </NeonButton>
    </form>
  );
};
