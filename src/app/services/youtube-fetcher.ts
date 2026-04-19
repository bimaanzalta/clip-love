import { YoutubeTranscript, type TranscriptResponse } from 'youtube-transcript';
import type { TranscriptSegment } from '../../modules/hook-detection';

export interface YoutubeVideoMeta {
  videoId: string;
  title: string;
  durationSeconds: number;
  segments: TranscriptSegment[];
}

// Extract video ID from all common YouTube URL formats
export function extractVideoId(url: string): string | null {
  try {
    const u = new URL(url);
    // youtu.be/VIDEO_ID
    if (u.hostname === 'youtu.be') return u.pathname.slice(1).split('?')[0] ?? null;
    // youtube.com/shorts/VIDEO_ID
    const shortsMatch = u.pathname.match(/^\/shorts\/([a-zA-Z0-9_-]{11})/);
    if (shortsMatch) return shortsMatch[1] ?? null;
    // youtube.com/watch?v=VIDEO_ID
    const v = u.searchParams.get('v');
    if (v) return v;
    // youtube.com/embed/VIDEO_ID
    const embedMatch = u.pathname.match(/^\/embed\/([a-zA-Z0-9_-]{11})/);
    if (embedMatch) return embedMatch[1] ?? null;
  } catch {
    // not a valid URL
  }
  return null;
}

async function fetchVideoTitle(url: string): Promise<string> {
  try {
    const oembedUrl = `https://www.youtube.com/oembed?url=${encodeURIComponent(url)}&format=json`;
    const res = await fetch(oembedUrl, { signal: AbortSignal.timeout(6000) });
    if (!res.ok) return 'YouTube video';
    const data = (await res.json()) as { title?: string };
    return data.title ?? 'YouTube video';
  } catch {
    return 'YouTube video';
  }
}

function toSegments(raw: TranscriptResponse[]): TranscriptSegment[] {
  return raw.map((item, index) => ({
    id: `yt_${index}`,
    start: Math.round(item.offset / 10) / 100,               // ms → seconds (2dp)
    end: Math.round((item.offset + item.duration) / 10) / 100,
    text: item.text.replace(/\n/g, ' ').trim(),
    speaker: 'Speaker',
  }));
}

export async function fetchYoutubeTranscript(url: string): Promise<YoutubeVideoMeta | null> {
  const videoId = extractVideoId(url);
  if (!videoId) return null;

  let raw: TranscriptResponse[];
  try {
    // try English first, then any available language
    raw = await YoutubeTranscript.fetchTranscript(url, { lang: 'en' });
  } catch {
    try {
      raw = await YoutubeTranscript.fetchTranscript(url);
    } catch {
      return null;
    }
  }

  if (!raw || raw.length === 0) return null;

  const segments = toSegments(raw);
  const lastSeg = segments.at(-1);
  const durationSeconds = lastSeg ? Math.ceil(lastSeg.end) : 0;

  const title = await fetchVideoTitle(url);

  return { videoId, title, durationSeconds, segments };
}
