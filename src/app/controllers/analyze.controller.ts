import type { Request, Response, NextFunction } from 'express';
import type { DetectHooks, TranscriptSegment } from '../../modules/hook-detection';
import type { RequestWithValidatedBody } from '../middleware/validate-body';
import type { AnalyzeRequest } from '../schemas/analyze.schema';
import { fetchYoutubeTranscript, extractVideoId } from '../services/youtube-fetcher';
import { pickTranscript } from '../fixtures/demo-transcripts';

export const createAnalyzeController = (detectHooks: DetectHooks) => ({
  analyze: async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { url, contentType, maxResults, shortsMode } =
        (req as RequestWithValidatedBody<AnalyzeRequest>).validatedBody;

      const isYoutube = Boolean(extractVideoId(url));

      let title: string;
      let durationSeconds: number;
      let segments: TranscriptSegment[];
      let source: 'youtube' | 'demo';

      if (isYoutube) {
        const yt = await fetchYoutubeTranscript(url);
        if (yt && yt.segments.length > 0) {
          title = yt.title;
          durationSeconds = yt.durationSeconds;
          segments = yt.segments;
          source = 'youtube';
        } else {
          // YouTube video found but no captions — fall back to demo
          const demo = pickTranscript(url);
          title = demo.title;
          durationSeconds = demo.durationSeconds;
          segments = demo.segments;
          source = 'demo';
        }
      } else {
        const demo = pickTranscript(url);
        title = demo.title;
        durationSeconds = demo.durationSeconds;
        segments = demo.segments;
        source = 'demo';
      }

      const result = await detectHooks({
        transcriptSegments: segments,
        contentType: contentType ?? (isYoutube ? 'video' : 'podcast'),
        maxResults: maxResults ?? 10,
        shortsMode,
      });

      res.status(200).json({
        data: {
          project: {
            id: `p_${Date.now()}`,
            title,
            url,
            durationSeconds,
            contentType: contentType ?? (isYoutube ? 'video' : 'podcast'),
            source,
          },
          hooks: result.hooks,
          stats: result.stats,
        },
      });
    } catch (error) {
      next(error);
    }
  },
});

export type AnalyzeController = ReturnType<typeof createAnalyzeController>;
