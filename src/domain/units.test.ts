import { describe, expect, it } from 'vitest';
import { formatWeight, kgToUnit, parseDecimal, parseWholeNumber, unitToKg } from './units';

describe('weight conversion', () => {
  it('is the identity for kg', () => {
    expect(kgToUnit(82.5, 'kg')).toBe(82.5);
    expect(unitToKg(82.5, 'kg')).toBe(82.5);
  });

  it('round-trips lb without visible drift', () => {
    const stored = unitToKg(45, 'lb');
    expect(stored).toBeCloseTo(20.4117, 4);
    expect(formatWeight(stored, 'lb')).toBe('45');
    expect(formatWeight(unitToKg(135.5, 'lb'), 'lb')).toBe('135.5');
  });
});

describe('formatWeight', () => {
  it('trims trailing zeros and rounds to 2 decimals', () => {
    expect(formatWeight(80, 'kg')).toBe('80');
    expect(formatWeight(82.5, 'kg')).toBe('82.5');
    expect(formatWeight(1.256, 'kg')).toBe('1.26');
    expect(formatWeight(undefined, 'kg')).toBe('');
  });
});

describe('parseDecimal', () => {
  it('accepts dot and comma decimals', () => {
    expect(parseDecimal('82.5')).toBe(82.5);
    expect(parseDecimal(' 82,5 ')).toBe(82.5);
    expect(parseDecimal('80.')).toBe(80);
    expect(parseDecimal('.5')).toBe(0.5);
    expect(parseDecimal('0')).toBe(0);
  });

  it('distinguishes empty from invalid', () => {
    expect(parseDecimal('')).toBeUndefined();
    expect(parseDecimal('  ')).toBeUndefined();
    expect(parseDecimal('.')).toBeNull();
    expect(parseDecimal('-5')).toBeNull();
    expect(parseDecimal('1.2.3')).toBeNull();
    expect(parseDecimal('abc')).toBeNull();
  });
});

describe('parseWholeNumber', () => {
  it('parses whole numbers only', () => {
    expect(parseWholeNumber('12')).toBe(12);
    expect(parseWholeNumber('')).toBeUndefined();
    expect(parseWholeNumber('1.5')).toBeNull();
    expect(parseWholeNumber('-1')).toBeNull();
  });
});
