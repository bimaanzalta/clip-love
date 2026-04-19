import { spawn } from 'child_process';
import { mkdirSync, existsSync, rmSync, readdirSync } from 'fs';
import { join } from 'path';
import ffmpeg from 'fluent-ffmpeg';

export const TMP_DIR = '/tmp/cliplove';

export type ClipFormat = 'landscape' | 'portrait-letterbox' | 'portrait-crop';

export interface ClipSpec {
  id: string;
  start: number;
  end: number;
  title: string;
}

export interface CutResult {
  id: string;
  title: string;
  filePath: string;
}

function ensureDir(dir: string) {
  if (!existsSync(dir)) mkdirSync(dir, { recursive: true });
}

function safeFilename(str: string): string {
  return str.replace(/[^a-zA-Z0-9_\-]/g, '_').slice(0, 60);
}

const BASE_ARGS = [
  '-f', 'bestvideo[ext=mp4][height<=720]+bestaudio[ext=m4a]/best[ext=mp4][height<=720]/best[ext=mp4]/best',
  '--merge-output-format', 'mp4',
  '--no-playlist',
  '--no-warnings',
];

function runYtdlp(args: string[]): Promise<void> {
  return new Promise((resolve, reject) => {
    const proc = spawn('yt-dlp', args);
    let stderr = '';
    proc.stderr.on('data', (d: Buffer) => { stderr += d.toString(); });
    proc.on('close', (code) => {
      if (code === 0) resolve();
      else reject(new Error(stderr.slice(-500)));
    });
  });
}

// Try multiple strategies in order until one succeeds
export async function downloadVideo(url: string, jobDir: string): Promise<string> {
  ensureDir(jobDir);
  const template = join(jobDir, 'source.%(ext)s');

  const COOKIES_FILE = '/tmp/cliplove/cookies.txt';

  const strategies: Array<{ label: string; extra: string[] }> = [
    // 1. Android client — bypasses many login gates without cookies
    {
      label: 'android client',
      extra: ['--extractor-args', 'youtube:player_client=android,web'],
    },
    // 2. Manual cookies file (user can export from browser extension)
    ...(existsSync(COOKIES_FILE)
      ? [{ label: 'cookies file', extra: ['--cookies', COOKIES_FILE] }]
      : []),
    // 3. Cookie from Chrome (if Chrome is installed and logged in)
    {
      label: 'chrome cookies',
      extra: ['--cookies-from-browser', 'chrome'],
    },
    // 4. Cookie from Firefox
    {
      label: 'firefox cookies',
      extra: ['--cookies-from-browser', 'firefox'],
    },
    // 5. Cookie from Chromium
    {
      label: 'chromium cookies',
      extra: ['--cookies-from-browser', 'chromium'],
    },
    // 6. Bare fallback
    {
      label: 'bare',
      extra: [],
    },
  ];

  let lastError = '';
  for (const { label, extra } of strategies) {
    // Clean up any partial files from previous attempt
    readdirSync(jobDir)
      .filter((f) => f.startsWith('source.'))
      .forEach((f) => { try { rmSync(join(jobDir, f)); } catch {} });

    try {
      await runYtdlp([...BASE_ARGS, ...extra, '-o', template, url]);
      const files = readdirSync(jobDir).filter((f) => f.startsWith('source.'));
      if (files.length > 0) return join(jobDir, files[0]!);
    } catch (err) {
      lastError = err instanceof Error ? err.message : String(err);
      // If error is not auth-related, don't bother trying next strategy
      const isAuthError =
        lastError.includes('cookies') ||
        lastError.includes('authentication') ||
        lastError.includes('Sign in') ||
        lastError.includes('bot') ||
        lastError.includes('403');
      if (!isAuthError) break;
    }
  }

  throw new Error(
    `Could not download video. yt-dlp error: ${lastError.slice(0, 300)}\n\n` +
    'Tip: export cookies from your browser with the yt-dlp browser extension ' +
    'and place them at /tmp/cliplove/cookies.txt, then restart the server.',
  );
}

// 9:16 portrait at 1080×1920
const PORTRAIT_LETTERBOX_FILTER =
  'scale=1080:1920:force_original_aspect_ratio=decrease,' +
  'pad=1080:1920:(ow-iw)/2:(oh-ih)/2:black,setsar=1';

const PORTRAIT_CROP_FILTER =
  'crop=ih*9/16:ih,scale=1080:1920,setsar=1';

const ENCODE_OPTS = [
  '-c:v', 'libx264',
  '-crf', '22',
  '-preset', 'fast',
  '-c:a', 'aac',
  '-ar', '44100',
  '-movflags', '+faststart',
];

export async function cutClip(
  sourceFile: string,
  outDir: string,
  spec: ClipSpec,
  format: ClipFormat = 'landscape',
): Promise<CutResult> {
  ensureDir(outDir);
  const filename = `${safeFilename(spec.title)}_${spec.id}.mp4`;
  const outPath = join(outDir, filename);

  await new Promise<void>((resolve, reject) => {
    let cmd = ffmpeg(sourceFile)
      .setStartTime(spec.start)
      .setDuration(spec.end - spec.start);

    if (format === 'portrait-letterbox') {
      cmd = cmd
        .videoFilter(PORTRAIT_LETTERBOX_FILTER)
        .outputOptions(ENCODE_OPTS);
    } else if (format === 'portrait-crop') {
      cmd = cmd
        .videoFilter(PORTRAIT_CROP_FILTER)
        .outputOptions(ENCODE_OPTS);
    } else {
      cmd = cmd.outputOptions(['-c copy', '-avoid_negative_ts make_zero']);
    }

    cmd
      .output(outPath)
      .on('end', () => resolve())
      .on('error', (err: Error) => reject(new Error(`ffmpeg: ${err.message}`)))
      .run();
  });

  return { id: spec.id, title: spec.title, filePath: outPath };
}

export async function cutAllClips(
  sourceFile: string,
  outDir: string,
  specs: ClipSpec[],
  onProgress?: (done: number, total: number) => void,
  format: ClipFormat = 'landscape',
): Promise<CutResult[]> {
  const results: CutResult[] = [];
  for (let i = 0; i < specs.length; i++) {
    const result = await cutClip(sourceFile, outDir, specs[i]!, format);
    results.push(result);
    onProgress?.(i + 1, specs.length);
  }
  return results;
}

export function cleanupJob(jobDir: string) {
  try {
    if (existsSync(jobDir)) rmSync(jobDir, { recursive: true, force: true });
  } catch {
    // best-effort cleanup
  }
}
