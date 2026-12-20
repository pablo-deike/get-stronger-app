import { describe, expect, it } from 'vitest';
import {
  formatWeight,
  kgToUnit,
  parseDecimal,
  parseWholeNumber,
  stepWeight,
  unitToKg,
} from './units';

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

describe('stepWeight', () => {
  it('steps in the display unit', () => {
    expect(stepWeight(80, 1, 2.5, 'kg')).toBe(82.5);
    expect(stepWeight(80, -1, 1.25, 'kg')).toBe(78.75);
    const fortyFiveLb = unitToKg(45, 'lb');
    expect(formatWeight(stepWeight(fortyFiveLb, 1, 5, 'lb'), 'lb')).toBe('50');
    expect(formatWeight(stepWeight(fortyFiveLb, -1, 2.5, 'lb'), 'lb')).toBe('42.5');
  });

  it('snaps odd weights to the next multiple of the step', () => {
    expect(stepWeight(81, 1, 2.5, 'kg')).toBe(82.5);
    expect(stepWeight(81, -1, 2.5, 'kg')).toBe(80);
    expect(formatWeight(stepWeight(80, 1, 2.5, 'lb'), 'lb')).toBe('177.5'); // 80 kg = 176.37 lb
    expect(formatWeight(stepWeight(80, -1, 2.5, 'lb'), 'lb')).toBe('175');
  });

  it('never goes below zero', () => {
    expect(stepWeight(1, -1, 2.5, 'kg')).toBe(0);
    expect(stepWeight(0, 1, 2.5, 'kg')).toBe(2.5);
  });
});
