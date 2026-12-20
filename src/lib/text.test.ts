import { describe, expect, it } from 'vitest';
import { cleanSpaces, foldText } from './text';

describe('foldText', () => {
  it('lowercases and strips diacritics', () => {
    expect(foldText('Prés Banca ÑÜ')).toBe('pres banca nu');
  });
});

describe('cleanSpaces', () => {
  it('trims and collapses whitespace', () => {
    expect(cleanSpaces('  Bench \t  Press \n')).toBe('Bench Press');
  });
});
