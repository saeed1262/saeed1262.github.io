import { describe, expect, it } from 'vitest';
import { toggleLabel } from './theme-toggle';

describe('toggleLabel', () => {
  it('names the palette and offers the other mode until the next phase', () => {
    expect(toggleLabel('night', true)).toBe('Night palette, following the sun. Switch to light until the next phase.');
    expect(toggleLabel('dawn', false)).toBe('Dawn palette, following the sun. Switch to dark until the next phase.');
  });

  it('falls back to light or dark before a phase is set', () => {
    expect(toggleLabel('', true)).toBe('Dark palette, following the sun. Switch to light until the next phase.');
    expect(toggleLabel('', false)).toBe('Light palette, following the sun. Switch to dark until the next phase.');
  });
});
