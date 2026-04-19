import type { HookClipCandidate } from '../../domain/types';

export interface RerankPromptInput {
  readonly candidates: readonly HookClipCandidate[];
  readonly limit: number;
  readonly contentType?: string;
}

export interface ChatMessages {
  readonly system: string;
  readonly user: string;
}

const SYSTEM = [
  'You are a short-form video hook evaluator for Shorts, Reels, and TikTok.',
  'You ONLY rank candidates that are provided to you.',
  'You MUST NOT invent new clips, new timestamps, or new ids.',
  'You MUST respond with a single JSON object and nothing else — no markdown, no prose.',
  'The JSON must strictly conform to the requested schema.',
].join(' ');

const RESPONSE_SCHEMA = [
  '{"rankings":[',
  '  {"id":"...","score":0-10,"reason":"...","hookText":"...","title":"...",',
  '   "signals":{"curiosity":0-1,"emotion":0-1,"controversy":0-1,"clarity":0-1,"standalone":0-1,"storytelling":0-1}}',
  ']}',
].join('\n');

export const buildRerankPrompt = (input: RerankPromptInput): ChatMessages => {
  const payload = input.candidates.map((c) => ({
    id: c.id,
    start: c.start,
    end: c.end,
    hookText: c.hookText,
    currentScore: c.score,
    currentSignals: c.signals,
  }));

  const user = [
    input.contentType
      ? `Content type: ${input.contentType}.`
      : 'Content type: long-form video (unspecified).',
    `Rank the BEST up to ${input.limit} candidates by short-form hook strength.`,
    '',
    'Evaluate each candidate on:',
    '- hook strength (stops a scroll in 2 seconds)',
    '- emotional pull',
    '- curiosity gap',
    '- clarity and pacing',
    '- standalone usefulness (makes sense without the rest of the video)',
    '- suitability for Shorts/Reels/TikTok retention',
    '',
    'Rules:',
    '- Only use the candidate ids provided.',
    '- Never invent or modify start/end timestamps; timestamps are owned by the application.',
    '- Order rankings from best to worst.',
    '- "title" is optional and must be <= 80 characters.',
    '- Do not include any field that is not in the schema.',
    '',
    'Return JSON of this shape:',
    RESPONSE_SCHEMA,
    '',
    'Candidates (JSON):',
    JSON.stringify(payload, null, 2),
  ].join('\n');

  return { system: SYSTEM, user };
};
