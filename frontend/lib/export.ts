import { formatRange, formatTimestamp } from './format';
import type { HookSuggestion, Clip } from '@/types';
import type { AnalyzeProject } from './api';

function downloadFile(content: string, filename: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

function safeSlug(str: string): string {
  return str.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 40);
}

export function exportHooksAsJson(hooks: HookSuggestion[], project?: AnalyzeProject | null) {
  const payload = {
    exportedAt: new Date().toISOString(),
    project: project ?? null,
    hooks: hooks.map((h) => ({
      id: h.id,
      title: h.title ?? h.hookText.slice(0, 60),
      hookText: h.hookText,
      range: formatRange(h.start, h.end),
      start: h.start,
      end: h.end,
      score: h.score,
      reason: h.reason ?? '',
      signals: h.signals,
    })),
  };
  const slug = safeSlug(project?.title ?? 'hooks');
  downloadFile(JSON.stringify(payload, null, 2), `cliplove-${slug}.json`, 'application/json');
}

export function exportHookAsScript(hook: HookSuggestion, project?: AnalyzeProject | null) {
  const lines = [
    `# ${hook.title ?? 'Hook clip'}`,
    `Source: ${project?.url ?? 'unknown'}`,
    `Range: ${formatRange(hook.start, hook.end)}`,
    `Score: ${hook.score.toFixed(1)} / 10`,
    '',
    hook.hookText,
    '',
    '## Signals',
    ...Object.entries(hook.signals).map(([k, v]) => `  ${k}: ${Math.round(v * 100)}%`),
  ];
  if (hook.reason) lines.push('', `## Reason`, hook.reason);
  const slug = safeSlug(hook.title ?? hook.hookText.slice(0, 30));
  downloadFile(lines.join('\n'), `hook-${slug}.txt`, 'text/plain');
}

export function exportClipsAsJson(clips: Clip[]) {
  const payload = {
    exportedAt: new Date().toISOString(),
    clips: clips.map((c) => ({
      id: c.id,
      title: c.title,
      range: formatRange(c.start, c.end),
      start: c.start,
      end: c.end,
      score: c.score,
      projectId: c.projectId,
    })),
  };
  downloadFile(JSON.stringify(payload, null, 2), `cliplove-clips.json`, 'application/json');
}

export function exportClipAsScript(clip: Clip) {
  const lines = [
    `# ${clip.title}`,
    `Range: ${formatRange(clip.start, clip.end)}`,
    `Score: ${clip.score.toFixed(1)} / 10`,
    `Project: ${clip.projectId}`,
  ];
  const slug = safeSlug(clip.title);
  downloadFile(lines.join('\n'), `clip-${slug}.txt`, 'text/plain');
}

export function copyToClipboard(text: string): Promise<void> {
  return navigator.clipboard.writeText(text);
}

// Format a hook for human-readable copy
export function hookToClipboardText(hook: HookSuggestion): string {
  return [
    hook.hookText,
    `— ${formatRange(hook.start, hook.end)} · Score ${hook.score.toFixed(1)}`,
  ].join('\n');
}
