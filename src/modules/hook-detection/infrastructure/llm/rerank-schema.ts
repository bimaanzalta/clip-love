import { z } from 'zod';

const unitInterval = z.number().min(0).max(1);

export const rerankResponseSchema = z.object({
  rankings: z
    .array(
      z.object({
        id: z.string().min(1),
        score: z.number().min(0).max(10),
        reason: z.string().min(1).max(600),
        hookText: z.string().max(400).optional(),
        title: z.string().max(120).optional(),
        signals: z.object({
          curiosity: unitInterval,
          emotion: unitInterval,
          controversy: unitInterval,
          clarity: unitInterval,
          standalone: unitInterval,
          storytelling: unitInterval,
        }),
      }),
    )
    .max(50),
});

export type RerankResponse = z.infer<typeof rerankResponseSchema>;
