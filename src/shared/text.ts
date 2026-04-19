const SENTENCE_BOUNDARY = /[.!?]+(\s|$)/g;

export const wordCount = (text: string): number =>
  text.trim() ? text.trim().split(/\s+/).filter(Boolean).length : 0;

export const sentenceCount = (text: string): number => {
  if (!text) return 0;
  const matches = text.match(SENTENCE_BOUNDARY);
  return matches?.length ?? 1;
};

export const averageSentenceLength = (text: string): number =>
  wordCount(text) / Math.max(1, sentenceCount(text));

export const wordsPerSecond = (text: string, seconds: number): number =>
  seconds > 0 ? wordCount(text) / seconds : 0;

export const countDistinctPhraseHits = (
  haystack: string,
  phrases: readonly string[],
): number => {
  const lower = haystack.toLowerCase();
  let distinct = 0;
  for (const phrase of phrases) {
    if (phrase && lower.includes(phrase.toLowerCase())) distinct += 1;
  }
  return distinct;
};

export const countRegexHits = (
  haystack: string,
  patterns: readonly RegExp[],
): number => {
  let total = 0;
  for (const pattern of patterns) {
    const flags = pattern.flags.includes('g') ? pattern.flags : `${pattern.flags}g`;
    const global = new RegExp(pattern.source, flags);
    const matches = haystack.match(global);
    if (matches) total += matches.length;
  }
  return total;
};

export const anyRegexMatch = (
  haystack: string,
  patterns: readonly RegExp[],
): boolean => patterns.some((p) => p.test(haystack));
