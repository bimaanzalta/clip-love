import { z } from 'zod';

export const analyzeRequestSchema = z.object({
  url: z.string().url('Must be a valid URL'),
  contentType: z.string().min(1).max(120).optional(),
  maxResults: z.number().int().positive().max(100).optional(),
  shortsMode: z.boolean().optional(),
});

export type AnalyzeRequest = z.infer<typeof analyzeRequestSchema>;
