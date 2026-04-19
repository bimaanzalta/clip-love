import { describe, it, expect } from 'vitest';
import { extractJson } from '../../src/modules/hook-detection/infrastructure/llm/json-extract';
import { LLMError } from '../../src/shared/errors';

describe('json-extract', () => {
  it('parses raw JSON', () => {
    expect(extractJson('{"a":1}')).toEqual({ a: 1 });
  });

  it('parses fenced JSON', () => {
    const fenced = '```json\n{"a":1}\n```';
    expect(extractJson(fenced)).toEqual({ a: 1 });
  });

  it('parses brace-sliced JSON inside prose', () => {
    const messy = 'Here is your JSON: {"a":1,"b":2} thanks!';
    expect(extractJson(messy)).toEqual({ a: 1, b: 2 });
  });

  it('throws LLMError when nothing parses', () => {
    expect(() => extractJson('totally not json')).toThrow(LLMError);
  });
});
