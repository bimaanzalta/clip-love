import type { Request, Response, NextFunction } from 'express';
import { join } from 'path';
import archiver from 'archiver';
import type { RequestWithValidatedBody } from '../middleware/validate-body';
import type { ClipExportRequest } from '../schemas/clip-export.schema';
import {
  TMP_DIR,
  downloadVideo,
  cutAllClips,
  cleanupJob,
} from '../services/clip-cutter';
import type { Logger } from '../../modules/hook-detection';

export const createClipExportController = (logger: Logger) => ({
  exportClips: async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const { url, clips, format = 'landscape' } =
      (req as RequestWithValidatedBody<ClipExportRequest>).validatedBody;

    const jobId = `job_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    const jobDir = join(TMP_DIR, jobId);

    logger.info('Starting clip export', { jobId, clipCount: clips.length });

    try {
      logger.info('Downloading video', { jobId });
      const sourceFile = await downloadVideo(url, jobDir);
      logger.info('Video downloaded', { jobId });

      const clipsDir = join(jobDir, 'clips');
      const results = await cutAllClips(sourceFile, clipsDir, clips, (done, total) => {
        logger.info(`Cut ${done}/${total} clips`, { jobId });
      }, format);

      logger.info('All clips cut', { jobId, count: results.length });

      if (results.length === 1) {
        const clip = results[0]!;
        res.setHeader('Content-Type', 'video/mp4');
        res.setHeader(
          'Content-Disposition',
          `attachment; filename="${encodeURIComponent(clip.title)}.mp4"`,
        );
        const { createReadStream } = await import('fs');
        const stream = createReadStream(clip.filePath);
        stream.on('end', () => cleanupJob(jobDir));
        stream.on('error', () => cleanupJob(jobDir));
        stream.pipe(res);
        return;
      }

      res.setHeader('Content-Type', 'application/zip');
      res.setHeader('Content-Disposition', 'attachment; filename="cliplove-clips.zip"');

      const archive = archiver('zip', { zlib: { level: 0 } });
      archive.on('error', (err) => {
        logger.error('Archiver error', { err: err.message });
        cleanupJob(jobDir);
        if (!res.headersSent) next(err);
      });
      archive.on('finish', () => cleanupJob(jobDir));

      archive.pipe(res);
      for (const clip of results) {
        archive.file(clip.filePath, { name: `${clip.title}.mp4` });
      }
      await archive.finalize();
    } catch (error) {
      cleanupJob(jobDir);
      logger.error('Export failed', {
        err: error instanceof Error ? error.message : String(error),
      });
      next(error);
    }
  },
});

export type ClipExportController = ReturnType<typeof createClipExportController>;
