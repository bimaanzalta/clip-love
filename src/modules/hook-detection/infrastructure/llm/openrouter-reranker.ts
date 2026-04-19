import { LLMError } from '../../../../shared/errors';
import type {
  HookReranker,
  Logger,
  RerankRequest,
  RerankedCandidate,
} from '../../application/ports';
import { extractJson } from './json-extract';
import { buildRerankPrompt, type ChatMessages } from './prompt';
import { rerankResponseSchema } from './rerank-schema';

export interface OpenRouterConfig {
  readonly apiKey: string;
  readonly baseUrl: string;
  readonly model: string;
  readonly timeoutMs: number;
  readonly httpReferer?: string;
  readonly appTitle?: string;
}

type FetchFn = typeof fetch;

/**
 * HookReranker backed by OpenRouter. Swap this out by writing another adapter
 * that implements {@link HookReranker}.
 */
export const createOpenRouterReranker = (
  config: OpenRouterConfig,
  logger: Logger,
  fetchImpl: FetchFn = fetch,
): HookReranker => ({
  async rerank(request: RerankRequest): Promise<RerankedCandidate[]> {
    if (request.candidates.length === 0) return [];

    const messages = buildRerankPrompt(request);
    const content = await callChatCompletions(config, messages, fetchImpl);
    const parsed = rerankResponseSchema.safeParse(extractJson(content));

    if (!parsed.success) {
      logger.warn('reranker returned invalid JSON shape', {
        issues: parsed.error.issues.slice(0, 5),
      });
      throw new LLMError('Reranker response failed schema validation', {
        code: 'LLM_INVALID_RESPONSE',
        context: { issues: parsed.error.issues },
      });
    }

    const allowed = new Set(request.candidates.map((c) => c.id));
    return parsed.data.rankings
      .filter((entry) => allowed.has(entry.id))
      .map((entry) => ({
        id: entry.id,
        score: entry.score,
        reason: entry.reason,
        hookText: entry.hookText,
        title: entry.title,
        signals: entry.signals,
      }));
  },
});

const callChatCompletions = async (
  config: OpenRouterConfig,
  messages: ChatMessages,
  fetchImpl: FetchFn,
): Promise<string> => {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), config.timeoutMs);

  try {
    const response = await fetchImpl(buildUrl(config.baseUrl), {
      method: 'POST',
      headers: buildHeaders(config),
      body: JSON.stringify({
        model: config.model,
        temperature: 0.2,
        response_format: { type: 'json_object' },
        messages: [
          { role: 'system', content: messages.system },
          { role: 'user', content: messages.user },
        ],
      }),
      signal: controller.signal,
    });

    if (!response.ok) {
      const body = await response.text().catch(() => '');
      throw new LLMError(`OpenRouter request failed: ${response.status}`, {
        context: { status: response.status, body: body.slice(0, 500) },
      });
    }

    const json = (await response.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    const content = json.choices?.[0]?.message?.content;
    if (!content || typeof content !== 'string') {
      throw new LLMError('OpenRouter response missing message content', {
        code: 'LLM_INVALID_RESPONSE',
      });
    }
    return content;
  } catch (error) {
    if (isAbort(error)) {
      throw new LLMError('OpenRouter request timed out', {
        code: 'LLM_TIMEOUT',
        cause: error,
      });
    }
    if (error instanceof LLMError) throw error;
    throw new LLMError('OpenRouter request failed', { cause: error });
  } finally {
    clearTimeout(timeout);
  }
};

const buildUrl = (baseUrl: string): string =>
  `${baseUrl.replace(/\/$/, '')}/chat/completions`;

const buildHeaders = (config: OpenRouterConfig): Record<string, string> => {
  const headers: Record<string, string> = {
    Authorization: `Bearer ${config.apiKey}`,
    'Content-Type': 'application/json',
  };
  if (config.httpReferer) headers['HTTP-Referer'] = config.httpReferer;
  if (config.appTitle) headers['X-Title'] = config.appTitle;
  return headers;
};

const isAbort = (error: unknown): boolean =>
  error instanceof Error && (error.name === 'AbortError' || error.message.includes('aborted'));
