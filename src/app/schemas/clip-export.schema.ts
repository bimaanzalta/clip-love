import { z } from 'zod';

const clipSpecSchema = z.object({
  id: z.string().min(1).max(200),
  start: z.number().nonnegative(),
  end: z.number().nonnegative(),
  title: z.string().min(1).max(200),
});

export const clipFormatSchema = z.enum(['landscape', 'portrait-letterbox', 'portrait-crop']);
export type ClipFormat = z.infer<typeof clipFormatSchema>;

export const clipExportRequestSchema = z.object({
  url: z.string().url('Must be a valid URL'),
  clips: z.array(clipSpecSchema).min(1).max(20),
  format: clipFormatSchema.optional().default('landscape'),
});

export type ClipExportRequest = z.infer<typeof clipExportRequestSchema>;
