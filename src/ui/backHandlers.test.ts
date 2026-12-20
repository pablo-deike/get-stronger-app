import { describe, expect, it } from 'vitest';
import { handleBack, registerBackHandler } from './backHandlers';

describe('back handlers', () => {
  it('runs only the newest handler, falling back as handlers are removed', () => {
    const calls: string[] = [];
    expect(handleBack()).toBe(false);
    const removeForm = registerBackHandler(() => calls.push('form'));
    const removeDialog = registerBackHandler(() => calls.push('dialog'));
    expect(handleBack()).toBe(true);
    removeDialog();
    removeDialog(); // removing twice is harmless
    handleBack();
    removeForm();
    expect(handleBack()).toBe(false);
    expect(calls).toEqual(['dialog', 'form']);
  });

  it('removes a handler from the middle without affecting the top one', () => {
    const calls: string[] = [];
    const removeA = registerBackHandler(() => calls.push('a'));
    const removeB = registerBackHandler(() => calls.push('b'));
    removeA();
    handleBack();
    removeB();
    expect(calls).toEqual(['b']);
  });
});
