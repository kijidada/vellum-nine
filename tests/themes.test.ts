import { describe, expect, it } from 'vitest';
import { getToggleTargetTheme, isDarkTheme } from '../src/themes/themes';

describe('Dark Mode Toggle Helpers', () => {
  it('classifies light and dark themes accurately', () => {
    expect(isDarkTheme('porcelain')).toBe(false);
    expect(isDarkTheme('matcha')).toBe(false);
    expect(isDarkTheme('terracotta')).toBe(false);
    expect(isDarkTheme('ink')).toBe(false);
    expect(isDarkTheme('obsidian')).toBe(true);
    expect(isDarkTheme('aurora')).toBe(true);
  });

  it('toggles between remembered light and dark themes', () => {
    expect(getToggleTargetTheme('porcelain', 'matcha', 'aurora')).toBe('aurora');
    expect(getToggleTargetTheme('aurora', 'matcha', 'aurora')).toBe('matcha');
    expect(getToggleTargetTheme('porcelain', 'porcelain', 'obsidian')).toBe('obsidian');
    expect(getToggleTargetTheme('obsidian', 'terracotta', 'obsidian')).toBe('terracotta');
  });

  it('falls back safely when remembered theme polarity mismatches', () => {
    expect(getToggleTargetTheme('obsidian', 'aurora', 'obsidian')).toBe('porcelain');
    expect(getToggleTargetTheme('porcelain', 'porcelain', 'matcha')).toBe('obsidian');
  });
});
