import { z } from 'zod';

const transcriptSegmentSchema = z
  .object({
    id: z.string().min(1).max(200),
    start: z.number().nonnegative(),
    end: z.number().nonnegative(),
    text: z.string().min(1).max(4000),
    speaker: z.string().min(1).max(120).optional(),
  })
  .refine((s) => s.end > s.start, {
    message: 'end must be greater than start',
    path: ['end'],
  });

export const detectHooksRequestSchema = z.object({
  transcriptSegments: z
    .array(transcriptSegmentSchema)
    .min(1, 'transcriptSegments cannot be empty')
    .max(5000),
  contentType: z.string().min(1).max(120).optional(),
  maxResults: z.number().int().positive().max(100).optional(),
  shortsMode: z.boolean().optional(),
});

export type DetectHooksRequest = z.infer<typeof detectHooksRequestSchema>;
