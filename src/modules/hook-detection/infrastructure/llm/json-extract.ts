import { LLMError } from '../../../../shared/errors';

/**
 * Best-effort JSON extractor for LLM responses.
 *   1. raw parse
 *   2. fenced block (```json ... ```)
 *   3. brace-slice fallback
 * Throws LLMError on complete failure.
 */
export const extractJson = (content: string): unknown => {
  const trimmed = content.trim();

  const attempts: Array<() => string | undefined> = [
    () => trimmed,
    () => trimmed.match(/```(?:json)?\s*([\s\S]*?)\s*```/i)?.[1],
    () => {
      const first = trimmed.indexOf('{');
      const last = trimmed.lastIndexOf('}');
      return first >= 0 && last > first ? trimmed.slice(first, last + 1) : undefined;
    },
  ];

  for (const attempt of attempts) {
    const candidate = attempt();
    if (!candidate) continue;
    try {
      return JSON.parse(candidate);
    } catch {
      // try next strategy
    }
  }

  throw new LLMError('LLM returned non-JSON content', {
    code: 'LLM_INVALID_RESPONSE',
    context: { preview: trimmed.slice(0, 200) },
  });
};
