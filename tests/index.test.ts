import { describe, expect, it } from 'vitest';
import { greet } from '../src/index.js';

describe('greet', () => {
  it('greets by name', () => {
    expect(greet({ name: 'Ada' })).toBe('Hello, Ada.');
  });

  it('adds excitement', () => {
    expect(greet({ name: 'Ada', excited: true })).toBe('Hello, Ada!');
  });

  it('throws on empty name', () => {
    expect(() => greet({ name: '  ' })).toThrow('name must be non-empty');
  });
});
