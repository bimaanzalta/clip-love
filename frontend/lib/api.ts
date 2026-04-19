import type { HookSuggestion } from '@/types';

const BASE = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3000';

// ---------- shared ----------

async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...init,
  });
  const json = await res.json();
  if (!res.ok) {
    const msg: string = json?.error?.message ?? `Request failed (${res.status})`;
    throw new Error(msg);
  }
  return json;
}

// ---------- types ----------

export interface AnalyzeProject {
  id: string;
  title: string;
  url: string;
  durationSeconds: number;
  contentType: string;
}

export interface AnalyzeStats {
  segmentCount: number;
  candidateCount: number;
  rerankerUsed: boolean;
  rerankerFallbackReason?: string;
}

export interface AnalyzeResponse {
  project: AnalyzeProject;
  hooks: HookSuggestion[];
  stats: AnalyzeStats;
}

export interface DetectHooksResponse {
  hooks: HookSuggestion[];
  stats: AnalyzeStats;
}

// ---------- endpoints ----------

export async function analyzeUrl(
  url: string,
  options?: { contentType?: string; maxResults?: number; shortsMode?: boolean },
): Promise<AnalyzeResponse> {
  const body = await apiFetch<{ data: AnalyzeResponse }>('/api/projects/analyze', {
    method: 'POST',
    body: JSON.stringify({ url, ...options }),
  });
  return body.data;
}

export async function detectHooks(
  transcriptSegments: Array<{ id: string; start: number; end: number; text: string; speaker?: string }>,
  options?: { contentType?: string; maxResults?: number },
): Promise<DetectHooksResponse> {
  const body = await apiFetch<{ data: DetectHooksResponse }>('/api/hooks/detect', {
    method: 'POST',
    body: JSON.stringify({ transcriptSegments, ...options }),
  });
  return body.data;
}

export async function healthCheck(): Promise<boolean> {
  try {
    const res = await fetch(`${BASE}/health`);
    return res.ok;
  } catch {
    return false;
  }
}

export type ClipFormat = 'landscape' | 'portrait-letterbox' | 'portrait-crop';

export interface ClipExportSpec {
  id: string;
  start: number;
  end: number;
  title: string;
}

// Returns a Blob (mp4 or zip) to be downloaded by the caller
export async function exportClipsVideo(
  url: string,
  clips: ClipExportSpec[],
  onProgress?: (msg: string) => void,
  format: ClipFormat = 'landscape',
): Promise<{ blob: Blob; filename: string }> {
  onProgress?.('Downloading video from source…');

  const res = await fetch(`${BASE}/api/clips/export`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ url, clips, format }),
  });

  if (!res.ok) {
    const json = await res.json().catch(() => ({})) as { error?: { message?: string } };
    throw new Error(json?.error?.message ?? `Export failed (${res.status})`);
  }

  onProgress?.('Cutting clips…');
  const blob = await res.blob();

  const disposition = res.headers.get('Content-Disposition') ?? '';
  const match = disposition.match(/filename="([^"]+)"/);
  const filename = match?.[1] ?? (clips.length === 1 ? `${clips[0]!.title}.mp4` : 'cliplove-clips.zip');

  return { blob, filename };
}

export function triggerBlobDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
