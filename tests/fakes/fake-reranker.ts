import type {
  HookReranker,
  RerankRequest,
  RerankedCandidate,
} from '../../src/modules/hook-detection';

export interface FakeRerankerOptions {
  readonly mode?: 'reverse' | 'passthrough' | 'throw';
  readonly error?: Error;
}

export interface FakeReranker extends HookReranker {
  readonly calls: RerankRequest[];
}

export const createFakeReranker = (options: FakeRerankerOptions = {}): FakeReranker => {
  const calls: RerankRequest[] = [];
  const mode = options.mode ?? 'passthrough';

  return {
    calls,
    async rerank(request: RerankRequest): Promise<RerankedCandidate[]> {
      calls.push(request);
      if (mode === 'throw') throw options.error ?? new Error('fake reranker error');

      const base = request.candidates.slice(0, request.limit);
      const ordered = mode === 'reverse' ? [...base].reverse() : base;
      return ordered.map((c, index) => ({
        id: c.id,
        score: Math.max(0, 10 - index * 0.5),
        signals: c.signals,
        reason: `fake rerank #${index + 1}`,
        hookText: c.hookText,
        title: `Hook ${index + 1}`,
      }));
    },
  };
};
