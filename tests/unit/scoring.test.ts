import { describe, it, expect } from 'vitest';
import { defaultScoringConfig } from '../../src/modules/hook-detection';
import { scoreText } from '../../src/modules/hook-detection/domain/scoring/scorer';

describe('scoring', () => {
  it('scores a strong curiosity + claim hook highly', () => {
    const result = scoreText(
      {
        text: "Here's the truth nobody tells you about raising your first million dollars: it nearly destroyed me. The real reason deals close has nothing to do with the deck.",
        durationSeconds: 12,
      },
      defaultScoringConfig,
    );

    expect(result.score).toBeGreaterThan(5);
    expect(result.signals.curiosity).toBeGreaterThan(0.3);
    expect(result.signals.emotion + result.signals.storytelling).toBeGreaterThan(0.2);
  });

  it('scores a boring filler-heavy transcript low', () => {
    const result = scoreText(
      {
        text: 'So, uh, like I said, it kinda depends, I guess. Anyway. Yeah, maybe sorta probably.',
        durationSeconds: 20,
      },
      defaultScoringConfig,
    );
    expect(result.score).toBeLessThan(3);
    expect(result.penalties.reasons.length).toBeGreaterThan(0);
  });

  it('is deterministic', () => {
    const input = {
      text: 'The trick is showing urgency without desperation. When I finally figured that out, we closed in 11 days.',
      durationSeconds: 18,
    };
    expect(scoreText(input, defaultScoringConfig)).toEqual(
      scoreText(input, defaultScoringConfig),
    );
  });

  it('handles empty text safely', () => {
    const result = scoreText({ text: '', durationSeconds: 10 }, defaultScoringConfig);
    expect(result.score).toBe(0);
  });

  it('clamps scores to 0..10', () => {
    const result = scoreText(
      {
        text: 'Amazing incredible insane brutal beautiful. Here\'s why, here\'s the truth. I cried. I was terrified. I will never forget.',
        durationSeconds: 25,
      },
      defaultScoringConfig,
    );
    expect(result.score).toBeGreaterThanOrEqual(0);
    expect(result.score).toBeLessThanOrEqual(10);
  });
});
