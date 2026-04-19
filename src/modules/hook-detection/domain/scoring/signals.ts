import { clamp01, saturate, weightedAverage } from '../../../../shared/math';
import {
  countDistinctPhraseHits,
  countRegexHits,
  averageSentenceLength,
  wordCount,
  wordsPerSecond,
  anyRegexMatch,
} from '../../../../shared/text';
import type { HookSignalName, HookSignals } from '../types';
import {
  controversyLex,
  curiosityLex,
  emotionLex,
  firstPersonPattern,
  pronounLeadPatterns,
  questionHookPatterns,
  storytellingLex,
  strongClaimPatterns,
  vagueReferencePatterns,
  type LexicalGroup,
} from './dictionaries';
import type { ScoringConfig } from './config';

export interface SignalContext {
  readonly text: string;
  readonly durationSeconds: number;
  readonly config: ScoringConfig;
}

export type SignalEvaluator = (ctx: SignalContext) => number;

/**
 * Phrase-based signals (curiosity, emotion, controversy, storytelling) share
 * the same structure: mix distinct phrase hits and regex hits, plus optional
 * extras. This factory expresses that shape once.
 */
interface PhraseSignalSpec {
  readonly lex: LexicalGroup;
  readonly phraseSoftCap: number;
  readonly patternSoftCap: number;
  readonly phraseWeight: number;
  readonly patternWeight: number;
  readonly extras?: ReadonlyArray<{
    readonly evaluate: (text: string) => number;
    readonly weight: number;
  }>;
}

const phraseSignal =
  (spec: PhraseSignalSpec): SignalEvaluator =>
  ({ text }) => {
    const phraseScore = saturate(
      countDistinctPhraseHits(text, spec.lex.phrases),
      spec.phraseSoftCap,
    );
    const patternScore = saturate(
      countRegexHits(text, spec.lex.patterns),
      spec.patternSoftCap,
    );
    const parts = [
      { value: phraseScore, weight: spec.phraseWeight },
      { value: patternScore, weight: spec.patternWeight },
      ...(spec.extras?.map((e) => ({
        value: clamp01(e.evaluate(text)),
        weight: e.weight,
      })) ?? []),
    ];
    return clamp01(weightedAverage(parts));
  };

const curiosity = phraseSignal({
  lex: curiosityLex,
  phraseSoftCap: 2,
  patternSoftCap: 2,
  phraseWeight: 0.4,
  patternWeight: 0.25,
  extras: [
    { evaluate: (t) => saturate(countRegexHits(t, questionHookPatterns), 2), weight: 0.2 },
    { evaluate: (t) => saturate(countRegexHits(t, strongClaimPatterns), 2), weight: 0.15 },
  ],
});

const emotion = phraseSignal({
  lex: emotionLex,
  phraseSoftCap: 2,
  patternSoftCap: 3,
  phraseWeight: 0.6,
  patternWeight: 0.4,
});

const controversy = phraseSignal({
  lex: controversyLex,
  phraseSoftCap: 2,
  patternSoftCap: 2,
  phraseWeight: 0.6,
  patternWeight: 0.4,
});

const storytelling = phraseSignal({
  lex: storytellingLex,
  phraseSoftCap: 2,
  patternSoftCap: 2,
  phraseWeight: 0.4,
  patternWeight: 0.3,
  extras: [
    { evaluate: (t) => saturate(countRegexHits(t, [firstPersonPattern]), 5), weight: 0.3 },
  ],
});

/**
 * Clarity is not a phrase match — it measures pacing and sentence shape.
 * Kept inline since it's the only bespoke phrase-agnostic positive signal.
 */
const clarity: SignalEvaluator = ({ text, durationSeconds, config }) => {
  if (wordCount(text) < 6) return 0.1;
  const sentenceScore = clamp01(1 - Math.abs(averageSentenceLength(text) - 14) / 18);

  const wps = wordsPerSecond(text, durationSeconds);
  const target = config.thresholds.minWordsPerSecond;
  const densityScore =
    wps >= target
      ? clamp01(1 - Math.abs(wps - (target + 0.8)) / 2.2)
      : clamp01(wps / target) * 0.7;

  return clamp01(sentenceScore * 0.55 + densityScore * 0.45);
};

/**
 * Standalone: does the clip make sense without earlier context?
 * Penalizes vague back-references and pronoun-led openings.
 */
const standalone: SignalEvaluator = ({ text }) => {
  if (wordCount(text) < 8) return 0.2;
  let base = 1;
  base -= Math.min(0.6, countRegexHits(text, vagueReferencePatterns) * 0.2);
  if (anyRegexMatch(text, pronounLeadPatterns)) base -= 0.25;
  if (/\b(i|we|you|my|our|the (problem|truth|issue|reality|thing))\b/i.test(text)) {
    base += 0.1;
  }
  return clamp01(base);
};

export const signalEvaluators: Readonly<Record<HookSignalName, SignalEvaluator>> = {
  curiosity,
  emotion,
  controversy,
  clarity,
  standalone,
  storytelling,
};

export const evaluateSignals = (ctx: SignalContext): HookSignals => {
  const result = {} as Record<HookSignalName, number>;
  for (const name of Object.keys(signalEvaluators) as HookSignalName[]) {
    result[name] = signalEvaluators[name](ctx);
  }
  return result as HookSignals;
};
